import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const logFilePath = path.join(process.cwd(), 'public', 'client_logs.txt');
    
    // Format log message
    const timestamp = new Date().toISOString();
    const logLine = `[${timestamp}] ${JSON.stringify(body)}\n`;
    
    // Append to file
    fs.appendFileSync(logFilePath, logLine, 'utf8');
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message });
  }
}
