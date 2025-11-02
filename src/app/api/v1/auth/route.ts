// src/app/api/v1/auth/route.ts
import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/database';
import { hashPassword, verifyPassword, setSessionCookie, clearSessionCookie, getSessionUserId } from '@/lib/auth';
import { ApiResponse, LoginRequest, RegisterRequest, UserResponse } from '@/types/api';

// GET /api/v1/auth - Get current session
export async function GET() {
    try {
        const userId = await getSessionUserId();

        if (!userId) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Not authenticated'
            }, { status: 401 });
        }

        const user = db.prepare(
            'SELECT id, email, name, created_at as createdAt FROM users WHERE id = ?'
        ).get(userId) as UserResponse | undefined;

        if (!user) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'User not found'
            }, { status: 404 });
        }

        return NextResponse.json<ApiResponse<UserResponse>>({
            success: true,
            data: user
        });

    } catch (error) {
        console.error('Session error:', error);
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Internal server error'
        }, { status: 500 });
    }
}

// POST /api/v1/auth?action=login - Login
// POST /api/v1/auth?action=register - Register
// POST /api/v1/auth?action=logout - Logout
export async function POST(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    try {
        switch (action) {
            case 'login':
                return await handleLogin(request);

            case 'register':
                return await handleRegister(request);

            case 'logout':
                return await handleLogout();

            default:
                return NextResponse.json<ApiResponse>({
                    success: false,
                    error: 'Invalid action. Use ?action=login, ?action=register, or ?action=logout'
                }, { status: 400 });
        }
    } catch (error) {
        console.error('Auth error:', error);
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Internal server error'
        }, { status: 500 });
    }
}

// Login handler
async function handleLogin(request: NextRequest) {
    const body: LoginRequest = await request.json();
    const { email, password } = body;

    if (!email || !password) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Email and password are required'
        }, { status: 400 });
    }

    const user = db.prepare(
        'SELECT id, email, name, password_hash, created_at as createdAt FROM users WHERE email = ?'
    ).get(email) as any;

    if (!user) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Invalid email or password'
        }, { status: 401 });
    }

    const isValid = await verifyPassword(password, user.password_hash);
    if (!isValid) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Invalid email or password'
        }, { status: 401 });
    }

    await setSessionCookie(user.id);

    const userResponse: UserResponse = {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt
    };

    return NextResponse.json<ApiResponse<UserResponse>>({
        success: true,
        data: userResponse,
        message: 'Login successful'
    });
}

// Register handler
async function handleRegister(request: NextRequest) {
    const body: RegisterRequest = await request.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'All fields are required'
        }, { status: 400 });
    }

    if (password.length < 6) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Password must be at least 6 characters'
        }, { status: 400 });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Email already exists'
        }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);

    const result = db.prepare(
        'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)'
    ).run(name, email, passwordHash);

    const userId = result.lastInsertRowid as number;

    const user = db.prepare(
        'SELECT id, email, name, created_at as createdAt FROM users WHERE id = ?'
    ).get(userId) as UserResponse;

    await setSessionCookie(userId);

    return NextResponse.json<ApiResponse<UserResponse>>({
        success: true,
        data: user,
        message: 'User registered successfully'
    }, { status: 201 });
}

// Logout handler
async function handleLogout() {
    await clearSessionCookie();

    return NextResponse.json<ApiResponse>({
        success: true,
        message: 'Logged out successfully'
    });
}