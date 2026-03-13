export const getCurrentYear = () => {
    return new Date().getFullYear();
};

export const getCurrentMonth = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
};

export const getPreviousMonth = (monthKey) => {
    let [y, m] = monthKey.split("-").map(Number);
    m -= 1;
    if (m === 0) { m = 12; y -= 1; }
    return `${y}-${String(m).padStart(2, "0")}`;
};


export const formatDateRo = (date) => {
    if (!date) return '';

    const d = date instanceof Date ? date : new Date(date);

    return d.toLocaleDateString('ro-RO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

