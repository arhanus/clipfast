import { NextResponse } from 'next/server';
import { collection, getDocs } from "firebase/firestore";
import { db } from '@/lib/firebase';
export async function GET() {
  try {
    const usersSnapshot = await getDocs(collection(db, "users"));

    const users = usersSnapshot.docs.map(doc => (doc.data()));

    return NextResponse.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
} 