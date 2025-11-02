// src/app/api/v1/references/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse } from '@/types/api';
import { BabyReferences } from '@/types/reference';
import { getBabyReferences } from '@/lib/references';

// GET /api/v1/references?birthDate=YYYY-MM-DD&weight=X&gender=male
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const birthDate = searchParams.get('birthDate');
        const weightStr = searchParams.get('weight');
        const gender = searchParams.get('gender') as 'male' | 'female' | 'other' | null;

        if (!birthDate) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Birth date is required'
            }, { status: 400 });
        }

        const weight = weightStr ? parseFloat(weightStr) : undefined;
        const references = getBabyReferences(birthDate, weight, gender || undefined);

        return NextResponse.json<ApiResponse<BabyReferences>>({
            success: true,
            data: references
        });

    } catch (error) {
        console.error('References API error:', error);
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Internal server error'
        }, { status: 500 });
    }
}