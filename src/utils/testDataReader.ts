import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import yaml from 'js-yaml';

const DATA_DIR = path.resolve(__dirname, '../data');

/**
 * Reads a CSV file from src/data and returns each row as an object keyed
 * by the header row. Best for flat, tabular data (e.g. sets of login
 * credentials to run the same test against).
 */
export function readCsv<T = Record<string, string>>(fileName: string): T[] {
    const filePath = path.join(DATA_DIR, fileName);
    const raw = fs.readFileSync(filePath, 'utf-8');

    return parse(raw, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
    }) as T[];
}

/**
 * Reads a YAML file from src/data and returns the parsed object/array.
 * Best for nested or structured data (e.g. a full user profile) where a
 * flat CSV row would be awkward.
 */
export function readYaml<T = unknown>(fileName: string): T {
    const filePath = path.join(DATA_DIR, fileName);
    const raw = fs.readFileSync(filePath, 'utf-8');
    return yaml.load(raw) as T;
}

export interface LoginTestData {
    testCase: string;
    username: string;
    password: string;
    expectedResult: 'success' | 'error';
}

export interface UserTestData {
    name: string;
    email: string;
    password: string;
    address: {
        street: string;
        city: string;
        zip: string;
    };
    preferences: {
        newsletter: boolean;
        role: 'standard' | 'admin';
    };
}