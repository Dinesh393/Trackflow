// Small helpers for downloading the user's own data.

export function toCsv(rows) {
    const columns = Object.keys(rows[0]);

    const escape = value => {
        let text = value === null || value === undefined ? "" : String(value);
        // Stops spreadsheet apps from running a cell as a formula.
        if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
        return `"${text.replace(/"/g, '""')}"`;
    };

    return "\uFEFF" + [
        columns.map(escape).join(","),
        ...rows.map(row => columns.map(column => escape(row[column])).join(","))
    ].join("\r\n");
}

export function downloadFile(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
