import { getDb } from "./mongodb";
import { promises as fs } from "fs";
import path from "path";

export type WisModule = {
    id: string;
    name: string;
    sheetName?: string;
    pdfLink?: string;
    videoLink?: string;
    description?: string;
};

export type Line = {
    id: string;
    name: string;
    wisModules: WisModule[];
};

export type Category = {
    id: string;
    name: string;
    lines: Line[];
};

export type Data = {
    mainPage: {
        heading: string;
        categories: Category[];
    };
};

export const DEFAULT_DATA: Data = {
    mainPage: {
        heading: "WIS Training Modules",
        categories: [],
    },
};

const COLLECTION = "app_data";
const DOCUMENT_ID = "singleton";

export async function getAppData(): Promise<Data> {
    try {
        const db = await getDb();
        const collection = db.collection<{ _id: string } & Data>(COLLECTION);
        const doc = await collection.findOne({ _id: DOCUMENT_ID });
        if (!doc) {
            // Try to bootstrap from local data.json if present
            try {
                const file = path.join(process.cwd(), "data.json");
                const raw = await fs.readFile(file, "utf8");
                const parsed = JSON.parse(raw) as Data;
                await collection.insertOne({ _id: DOCUMENT_ID, ...parsed });
                return parsed;
            } catch {
                await collection.insertOne({ _id: DOCUMENT_ID, ...DEFAULT_DATA });
                return DEFAULT_DATA;
            }
        }
        const data: Data = { mainPage: (doc as Data).mainPage };
        return data;
    } catch {
        // If DB is unavailable, fall back to default so the app can render
        return DEFAULT_DATA;
    }
}

export async function setAppData(data: Data): Promise<void> {
    const db = await getDb();
    const collection = db.collection<{ _id: string } & Data>(COLLECTION);
    await collection.updateOne({ _id: DOCUMENT_ID }, { $set: { ...data } }, { upsert: true });
}


