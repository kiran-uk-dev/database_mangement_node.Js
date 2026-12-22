const form = document.getElementById('tableForm');
const fieldsContainer = document.getElementById('fieldsContainer');
const addFieldBtn = document.getElementById('addField');
const tablesList = document.getElementById('tablesList');
const tableDetails = document.getElementById('tableDetails');
const insertFormContainer = document.getElementById('insertFormContainer');

function createFieldRow() {
    const div = document.createElement('div');

    div.className = 'field-row';

    div.innerHTML = `
        <input class="fieldName" placeholder="Field name" required>

        <select class="fieldType">
            <option value="STRING">STRING</option>
            <option value="INTEGER">INTEGER</option>
            <option value="BOOLEAN">BOOLEAN</option>
            <option value="JSON">JSON</option>
            <option value="DOUBLE">DOUBLE</option>
        </select>

        <button type="button" class="remove-btn">Delete</button>
    `;

    return div;
}

fieldsContainer.appendChild(createFieldRow());

addFieldBtn.addEventListener('click', () => {
    fieldsContainer.appendChild(createFieldRow());
});

fieldsContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-btn')) {
        if (fieldsContainer.children.length > 1) {
            e.target.parentElement.remove();
        } else {
            alert('At least one field is required');
        }
    }
});
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const tableName = document.getElementById('tableName').value.trim();

    const fields = [];

    document.querySelectorAll('.field-row').forEach(row => {
        fields.push({
            name: row.querySelector('.fieldName').value.trim(),
            type: row.querySelector('.fieldType').value
        });
    });

    try {
        const response = await fetch('/api/tables', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tableName, fields })
        });

        const message = await response.text();

        if (!response.ok) throw new Error(message);

        alert(message);

        form.reset();
        fieldsContainer.innerHTML = '';
        fieldsContainer.appendChild(createFieldRow());

        getTables();

    } catch (error) {
        alert(error.message);
    }
});

async function getTables() {
    try {
        const response = await fetch('/api/tables');
        const tables = await response.json();

        tablesList.innerHTML = '';

        tables.forEach(table => {
            const tableName = typeof table === 'string'
                ? table
                : Object.values(table)[0];

            const div = document.createElement('div');
            div.className = 'table-item';

            const name = document.createElement('button');
            name.textContent = tableName;

            // Click table name to see records
            name.addEventListener('click', () => openTable(tableName));

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.className = 'delete-btn';

            deleteBtn.addEventListener('click', () => deleteTable(tableName));

            div.append(name, deleteBtn);
            tablesList.appendChild(div);
        });

    } catch (error) {
        console.log(error);
    }
}


async function deleteTable(tableName) {
    if (!confirm(`Delete ${tableName}?`)) return;

    try {
        const response = await fetch(`/api/tables/${encodeURIComponent(tableName)}`, {
            method: 'DELETE'
        });

        const message = await response.text();

        if (!response.ok) throw new Error(message);

        alert(message);

        tableDetails.innerHTML = '';
        insertFormContainer.innerHTML = '';

        getTables();

    } catch (error) {
        alert(error.message);
    }
}

async function openTable(tableName) {
    try {
        const response = await fetch(`/api/tables/${encodeURIComponent(tableName)}/records`);
        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        insertFormContainer.innerHTML = '';

        let html = `
            <h2>${escapeHTML(tableName)} Table</h2>
            <button id="insertRecordBtn" type="button">+ Insert Record</button>

            <table>
                <thead>
                    <tr>
        `;

        
        result.columns.forEach(column => {
            html += `<th>${escapeHTML(column.Field)}</th>`;
        });

        html += '</tr></thead><tbody>';

        
        if (result.records.length === 0) {
            html += `<tr><td colspan="${result.columns.length}">No records found</td></tr>`;
        } else {
            result.records.forEach(record => {
                html += '<tr>';

                result.columns.forEach(column => {
                    html += `<td>${escapeHTML(record[column.Field])}</td>`;
                });

                html += '</tr>';
            });
        }

        html += '</tbody></table>';

        tableDetails.innerHTML = html;

        document.getElementById('insertRecordBtn').addEventListener('click', () => {
            showInsertForm(tableName, result.columns);
        });

    } catch (error) {
        alert(error.message);
    }
}


function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}


function showInsertForm(tableName, columns) {
    let html = `
        <h3>Insert Record - ${escapeHTML(tableName)}</h3>
        <form id="recordForm">
    `;

    
    columns.forEach(column => {
        if (['id', 'created_at', 'updated_at'].includes(column.Field)) return;

        html += `
            <label>${escapeHTML(column.Field)}</label>
            <input
                type="text"
                name="${escapeHTML(column.Field)}"
                placeholder="Enter ${escapeHTML(column.Field)}"
                required
            >
        `;
    });

    html += `
        <button type="submit">Save Record</button>
        <button type="button" id="cancelInsert">Cancel</button>
        </form>
    `;

    insertFormContainer.innerHTML = html;

    
    document.getElementById('cancelInsert').addEventListener('click', () => {
        insertFormContainer.innerHTML = '';
    });

    
    document.getElementById('recordForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = Object.fromEntries(new FormData(e.target));

        try {
            const response = await fetch(`/api/tables/${encodeURIComponent(tableName)}/records`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) throw new Error(result.message);

            alert(result.message);

            insertFormContainer.innerHTML = '';
            openTable(tableName);

        } catch (error) {
            alert(error.message);
        }
    });
}


getTables();
