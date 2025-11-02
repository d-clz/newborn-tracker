// src/app/(dashboard)/babies/[id]/page.tsx
'use client';

import { useParams } from 'next/navigation';
import BabyDetailView from '@/components/babies/BabyDetailView';

export default function BabyDetailPage() {
    const params = useParams();
    const babyId = parseInt(params.id as string);

    return <BabyDetailView babyId={babyId} />;
}