const form =  document.getElementById('tableForm');
const fieldsContainer = document.getElementById('fieldsContainer');
const addFieldBtn = document.getElementById('addField');
const tablesList = document.getElementById('tablesList');

function createFieldRow(){
    const div = document.createElement('div');
    div.className = 'field-row';
    div.innerHTML = `<input type="text" class="fieldName" placeholder="Field name" required>
    <select class="fieldType">
      <option value="STRING">STRING</option>
            <option value="INTEGER">INTEGER</option>
            <option value="BOOLEAN">BOOLEAN</option>
            <option value="JSON">JSON</option>
            <option value="DOUBLE">DOUBLE</option>
        </select>

        <button type="button" class="remove-btn">delete</button>
    `;
    return div;
}

fieldsContainer.appendChild(createFieldRow());

addFieldBtn.addEventListener('click', () => {
   fieldsContainer.appendChild(createFieldRow());
});

fieldsContainer.addEventListener('click', (e) => {

    if (e.target.classList.contains('remove-btn')) {

        const rows = document.querySelectorAll('.field-row');

        if (rows.length > 1) {
            e.target.parentElement.remove();
        } else {
            alert('At least one field is required');
        }

    }

});

form.addEventListener('submit', async (e) => {

    e.preventDefault();

    const tableName = document.getElementById('tableName').value.trim();

    const rows = document.querySelectorAll('.field-row');

    const fields = [];

    rows.forEach(row => {

        const name = row.querySelector('.fieldName').value.trim();

        const type = row.querySelector('.fieldType').value;

        fields.push({ name, type });

    });

    try {
          const response = await fetch('/api/tables', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                tableName,
                fields
            })
        });

        const message = await response.text();

        if (!response.ok) {
            throw new Error(message);
        }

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

            const tableName = Object.values(table)[0];

            const div = document.createElement('div');

            div.className = 'table-item';

            const name = document.createElement('span');

            name.textContent = tableName;

            const button = document.createElement('button');

            button.textContent = 'Delete';

            button.className = 'delete-btn';

            button.addEventListener('click', () => {

                deleteTable(tableName);

            });

            div.append(name, button);

            tablesList.appendChild(div);

        });

    } catch (error) {

        console.log(error);

    }

}

async function deleteTable(tableName) {

    const confirmDelete = confirm(
        `Are you sure you want to delete ${tableName}?`
    );

    if (!confirmDelete) return;

    try {

        const response = await fetch(
            `/api/tables/${encodeURIComponent(tableName)}`,
            {
                method: 'DELETE'
            }
        );

        const message = await response.text();

        if (!response.ok) {
            throw new Error(message);
        }

        alert(message);

        getTables();

    } catch (error) {

        alert(error.message);

    }

}
getTables();