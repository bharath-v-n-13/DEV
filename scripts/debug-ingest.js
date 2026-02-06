
const fs = require('fs');
const path = require('path');

function parseCSVLine(line, delimiter = ',') {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === delimiter && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result;
}

async function run() {
    try {
        const filePath = path.join(process.cwd(), 'sample_crm_data_force.csv');
        const buffer = fs.readFileSync(filePath);

        console.log("File read. Size:", buffer.length);
        console.log("First bytes:", buffer.subarray(0, 5));

        // Detect encoding
        let fileContent = '';
        if (buffer[0] === 0xFF && buffer[1] === 0xFE) {
            console.log("Detected BOM: UTF-16LE");
            fileContent = buffer.subarray(2).toString('utf16le');
        } else if (buffer[0] === 0xEF && buffer[1] === 0xBB && buffer[2] === 0xBF) {
            console.log("Detected BOM: UTF-8");
            fileContent = buffer.subarray(3).toString('utf8');
        } else {
            let isUtf16 = true && buffer.length > 2;
            const checkLen = Math.min(buffer.length, 50);
            for (let i = 1; i < checkLen; i += 2) {
                if (buffer[i] !== 0) {
                    isUtf16 = false;
                    break;
                }
            }
            console.log("Heuristic detection:", isUtf16 ? "UTF-16LE" : "UTF-8");
            fileContent = buffer.toString(isUtf16 ? 'utf16le' : 'utf8');
        }

        const lines = fileContent.split(/\r\n|\n|\r/).filter(l => l.trim().length > 0);
        console.log("Total lines:", lines.length);

        if (lines.length === 0) return;

        const firstLine = lines[0];
        let delimiter = ',';
        if (firstLine.includes('\t')) delimiter = '\t';
        else if (firstLine.includes(';')) delimiter = ';';

        console.log("Detected delimiter:", delimiter === '\t' ? '\\t' : delimiter);

        const headers = parseCSVLine(lines[0].toLowerCase(), delimiter);
        console.log("Headers:", headers);

        const idx = {
            id: headers.findIndex(h => h.includes('id')),
            company: headers.findIndex(h => h.includes('company') || h.includes('name')),
            spend: headers.findIndex(h => h.includes('spend') || h.includes('amount') || h.includes('revenue') || h.includes('value')),
        };
        console.log("Indices:", idx);

        if (lines.length > 1) {
            const sampleData = lines[1];
            console.log("First data line:", sampleData);
            const cols = parseCSVLine(sampleData, delimiter);
            console.log("Parsed cols:", cols);
        }

    } catch (e) {
        console.error(e);
    }
}

run();
