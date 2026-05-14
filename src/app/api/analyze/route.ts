import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(req: Request) {
  try {
    const { opinions } = await req.json();

    if (!opinions || !Array.isArray(opinions) || opinions.length === 0) {
      return NextResponse.json(
        { error: "Invalid payload. 'opinions' must be a non-empty array of strings." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: "Server Configuration Error: Gemini API Key is missing." },
        { status: 500 }
      );
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `Anda adalah analis sentimen data profesional.
Tugas Anda adalah membaca daftar opini/ulasan pengguna berikut ini dan memberikan analisis sentimen secara keseluruhan.

Instruksi:
1. Hitung persentase sentimen (positif, netral, negatif) dari seluruh ulasan. Total ketiga persentase WAJIB tepat 100.
2. Tulis 2-3 kalimat "Ringkasan Eksekutif" berbahasa Indonesia yang profesional, merangkum pain points utama atau pujian yang paling banyak muncul.
3. Anda WAJIB mengembalikan respons dalam format JSON murni TANPA markdown block.

Format JSON yang DIWAJIBKAN:
{
  "sentiment": {
    "positif": number,
    "netral": number,
    "negatif": number
  },
  "ringkasan": "string"
}

Daftar Opini:
${JSON.stringify(opinions)}
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Parse the JSON to ensure it's valid before sending to client
    const jsonResponse = JSON.parse(responseText);

    return NextResponse.json(jsonResponse);
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
