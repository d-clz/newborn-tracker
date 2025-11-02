// src/app/api/v1/babies/route.ts
import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/database';
import { getSessionUserId } from '@/lib/auth';
import { ApiResponse } from '@/types/api';
import { Baby, CreateBabyRequest, UpdateBabyRequest, ShareBabyRequest } from '@/types/baby';

// GET /api/v1/babies - Get all babies for current user (owned + shared)
export async function GET() {
    try {
        const userId = await getSessionUserId();
        if (!userId) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Not authenticated'
            }, { status: 401 });
        }

        // Get owned babies
        const ownedBabies = db.prepare(`
      SELECT 
        id, user_id as userId, name, birth_date as birthDate, 
        gender, photo_url as photoUrl, notes,
        current_weight as currentWeight, weight_unit as weightUnit,
        created_at as createdAt, updated_at as updatedAt
      FROM babies 
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(userId) as Baby[];

        // Get shared babies
        const sharedBabiesRaw = db.prepare(`
      SELECT 
        b.id, b.user_id as userId, b.name, b.birth_date as birthDate,
        b.gender, b.photo_url as photoUrl, b.notes,
        b.current_weight as currentWeight, b.weight_unit as weightUnit,
        b.created_at as createdAt, b.updated_at as updatedAt,
        bs.permission
      FROM babies b
      INNER JOIN baby_shares bs ON b.id = bs.baby_id
      WHERE bs.shared_with_user_id = ?
      ORDER BY b.created_at DESC
    `).all(userId);

        const sharedBabies: Baby[] = (sharedBabiesRaw as any[]).map(baby => ({
            ...baby,
            permission: baby.permission as 'view' | 'edit'
        }));

        const allBabies: Baby[] = [...ownedBabies, ...sharedBabies];

        return NextResponse.json<ApiResponse<Baby[]>>({
            success: true,
            data: allBabies
        });

    } catch (error) {
        console.error('Get babies error:', error);
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Internal server error'
        }, { status: 500 });
    }
}

// POST /api/v1/babies - Create new baby
// POST /api/v1/babies?action=update&id=X - Update baby
// POST /api/v1/babies?action=share&id=X - Share baby with another user
// POST /api/v1/babies?action=delete&id=X - Delete baby
export async function POST(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const babyId = searchParams.get('id');

    try {
        const userId = await getSessionUserId();
        if (!userId) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Not authenticated'
            }, { status: 401 });
        }

        switch (action) {
            case 'update':
                if (!babyId) {
                    return NextResponse.json<ApiResponse>({
                        success: false,
                        error: 'Baby ID is required'
                    }, { status: 400 });
                }
                return await handleUpdateBaby(request, userId, parseInt(babyId));

            case 'share':
                if (!babyId) {
                    return NextResponse.json<ApiResponse>({
                        success: false,
                        error: 'Baby ID is required'
                    }, { status: 400 });
                }
                return await handleShareBaby(request, userId, parseInt(babyId));

            case 'delete':
                if (!babyId) {
                    return NextResponse.json<ApiResponse>({
                        success: false,
                        error: 'Baby ID is required'
                    }, { status: 400 });
                }
                return await handleDeleteBaby(userId, parseInt(babyId));

            default:
                return await handleCreateBaby(request, userId);
        }
    } catch (error) {
        console.error('Babies API error:', error);
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Internal server error'
        }, { status: 500 });
    }
}

// Create baby
async function handleCreateBaby(request: NextRequest, userId: number) {
    const body: CreateBabyRequest = await request.json();
    const { name, birthDate, gender, notes, currentWeight, weightUnit } = body;

    if (!name || !birthDate) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Name and birth date are required'
        }, { status: 400 });
    }

    const result = db.prepare(`
    INSERT INTO babies (user_id, name, birth_date, gender, notes, current_weight, weight_unit)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(userId, name, birthDate, gender || null, notes || null, currentWeight || null, weightUnit || 'kg');

    const babyId = result.lastInsertRowid as number;

    const baby = db.prepare(`
    SELECT 
      id, user_id as userId, name, birth_date as birthDate,
      gender, photo_url as photoUrl, notes,
      current_weight as currentWeight, weight_unit as weightUnit,
      created_at as createdAt, updated_at as updatedAt
    FROM babies WHERE id = ?
  `).get(babyId) as Baby;

    return NextResponse.json<ApiResponse<Baby>>({
        success: true,
        data: baby,
        message: 'Baby profile created successfully'
    }, { status: 201 });
}

// Update baby
async function handleUpdateBaby(request: NextRequest, userId: number, babyId: number) {
    // Check ownership or edit permission
    const hasAccess = db.prepare(`
    SELECT id FROM babies WHERE id = ? AND user_id = ?
    UNION
    SELECT b.id FROM babies b
    INNER JOIN baby_shares bs ON b.id = bs.baby_id
    WHERE b.id = ? AND bs.shared_with_user_id = ? AND bs.permission = 'edit'
  `).get(babyId, userId, babyId, userId);

    if (!hasAccess) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Not authorized to update this baby'
        }, { status: 403 });
    }

    const body: UpdateBabyRequest = await request.json();
    const updates: string[] = [];
    const values: any[] = [];

    if (body.name !== undefined) {
        updates.push('name = ?');
        values.push(body.name);
    }
    if (body.birthDate !== undefined) {
        updates.push('birth_date = ?');
        values.push(body.birthDate);
    }
    if (body.gender !== undefined) {
        updates.push('gender = ?');
        values.push(body.gender);
    }
    if (body.notes !== undefined) {
        updates.push('notes = ?');
        values.push(body.notes);
    }
    if (body.currentWeight !== undefined) {
        updates.push('current_weight = ?');
        values.push(body.currentWeight);
    }
    if (body.weightUnit !== undefined) {
        updates.push('weight_unit = ?');
        values.push(body.weightUnit);
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(babyId);

    db.prepare(`
    UPDATE babies SET ${updates.join(', ')} WHERE id = ?
  `).run(...values);

    const baby = db.prepare(`
    SELECT 
      id, user_id as userId, name, birth_date as birthDate,
      gender, photo_url as photoUrl, notes,
      current_weight as currentWeight, weight_unit as weightUnit,
      created_at as createdAt, updated_at as updatedAt
    FROM babies WHERE id = ?
  `).get(babyId) as Baby;

    return NextResponse.json<ApiResponse<Baby>>({
        success: true,
        data: baby,
        message: 'Baby profile updated successfully'
    });
}

// Share baby
async function handleShareBaby(request: NextRequest, userId: number, babyId: number) {
    // Check ownership
    const baby = db.prepare('SELECT user_id FROM babies WHERE id = ?').get(babyId) as any;

    if (!baby || baby.user_id !== userId) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Not authorized to share this baby'
        }, { status: 403 });
    }

    const body: ShareBabyRequest = await request.json();
    const { email, permission } = body;

    // Find user by email
    const targetUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as any;

    if (!targetUser) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'User not found'
        }, { status: 404 });
    }

    if (targetUser.id === userId) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Cannot share with yourself'
        }, { status: 400 });
    }

    // Check if already shared
    const existingShare = db.prepare(`
    SELECT id FROM baby_shares WHERE baby_id = ? AND shared_with_user_id = ?
  `).get(babyId, targetUser.id);

    if (existingShare) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Baby already shared with this user'
        }, { status: 409 });
    }

    db.prepare(`
    INSERT INTO baby_shares (baby_id, shared_with_user_id, shared_by_user_id, permission)
    VALUES (?, ?, ?, ?)
  `).run(babyId, targetUser.id, userId, permission);

    return NextResponse.json<ApiResponse>({
        success: true,
        message: 'Baby shared successfully'
    });
}

// Delete baby
async function handleDeleteBaby(userId: number, babyId: number) {
    // Only owner can delete
    const baby = db.prepare('SELECT user_id FROM babies WHERE id = ?').get(babyId) as any;

    if (!baby || baby.user_id !== userId) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Not authorized to delete this baby'
        }, { status: 403 });
    }

    db.prepare('DELETE FROM babies WHERE id = ?').run(babyId);

    return NextResponse.json<ApiResponse>({
        success: true,
        message: 'Baby profile deleted successfully'
    });
}