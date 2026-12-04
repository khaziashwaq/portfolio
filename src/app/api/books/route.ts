import { NextResponse } from "next/server";
import books from "@/data/books.json";

// Goodreads retired its RSS feeds, so shelves are a snapshot saved in src/data/books.json.
export function GET() {
  return NextResponse.json(books);
}
