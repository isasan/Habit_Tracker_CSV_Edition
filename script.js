document.addEventListener('DOMContentLoaded', () => {
    const habitInput = document.getElementById('habitInput');
    const addHabitBtn = document.getElementById('addHabitBtn');
    const habitList = document.getElementById('habitList');
    const csvFileInput = document.getElementById('csvFileInput');
    const exportBtn = document.getElementById('exportBtn');
    const dateSelect = document.getElementById('dateSelect');
    const generateMonthBtn = document.getElementById('generateMonthBtn');

    // Inicializar con la fecha de hoy
    dateSelect.value = new Date().toISOString().split('T')[0];

    let habits = [];
    let currentTableDate = new Date(); // Controla el mes que muestra la matriz
    let habitsChart = null; // Instancia del gráfico

    // --- FUNCIONES DE CSV ---

    const parseCSV = (text) => {
        const lines = text.split('\n').filter(line => line.trim() !== '');
        const map = new Map();
        
        lines.slice(1).forEach(line => {
            const [name, date] = line.split(',').map(s => s.replace(/"/g, '').trim());
            if (!name) return;
            if (!map.has(name)) map.set(name, []);
            if (date) map.get(name).push(date);
        });

        return Array.from(map, ([name, dates]) => ({ name, dates }));
    };

    const convertToCSV = (data) => {
        const header = "Habito,Fecha";
        const rows = [];
        data.forEach(h => {
            if (h.dates.length === 0) {
                rows.push(`"${h.name}",`);
            } else {
                h.dates.forEach(date => rows.push(`"${h.name}",${date}`));
            }
        });
        return [header, ...rows].join('\n');
    };

    const downloadCSV = () => {
        if (habits.length === 0) {
            alert("No hay hábitos para exportar.");
            return;
        }
        const csvContent = convertToCSV(habits);
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `habitos_${new Date().toISOString().slice(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // --- GESTIÓN DE INTERFAZ ---

    const renderChart = () => {
        const ctx = document.getElementById('habitsChart').getContext('2d');
        const year = currentTableDate.getFullYear();
        const month = currentTableDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const stats = habits.map(h => {
            const count = h.dates.filter(date => {
                const d = new Date(date + "T00:00:00");
                return d.getFullYear() === year && d.getMonth() === month;
            }).length;
            const percentage = daysInMonth > 0 ? ((count / daysInMonth) * 100).toFixed(1) : 0;
            return { label: `${h.name} (${percentage}%)`, count };
        });

        const labels = stats.map(s => s.label);
        const data = stats.map(s => s.count);

        if (habitsChart) {
            habitsChart.data.labels = labels;
            habitsChart.data.datasets[0].data = data;
            habitsChart.update();
        } else {
            habitsChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Días completados',
                        data: data,
                        backgroundColor: '#4f46e5',
                        borderRadius: 6,
                        borderSkipped: false,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { stepSize: 1, precision: 0 }
                        }
                    }
                }
            });
        }
    };

    const renderProgressTable = () => {
        const progressTableHead = document.getElementById('progressTableHead');
        const progressTableBody = document.getElementById('progressTableBody');
        const monthLabel = document.getElementById('monthLabel');
        
        progressTableHead.innerHTML = '';
        progressTableBody.innerHTML = '';
        
        if (habits.length === 0) {
            progressTableBody.innerHTML = '<tr><td class="text-center text-muted py-4">No hay hábitos definidos.</td></tr>';
            return;
        }

        // Actualizar etiqueta del mes (ej: Octubre 2023)
        const labelText = currentTableDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
        monthLabel.textContent = labelText.charAt(0).toUpperCase() + labelText.slice(1);

        // 1. Generar Encabezado: Fecha | Hábito 1 | Hábito 2...
        const headerRow = document.createElement('tr');
        headerRow.innerHTML = '<th class="text-start">Fecha</th>';
        habits.forEach(h => {
            const th = document.createElement('th');
            th.textContent = h.name;
            headerRow.appendChild(th);
        });
        progressTableHead.appendChild(headerRow);

        // 2. Generar todas las fechas del mes seleccionado
        const year = currentTableDate.getFullYear();
        const month = currentTableDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        const allDates = [];
        for (let i = 1; i <= daysInMonth; i++) {
            allDates.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`);
        }

        if (allDates.length === 0) {
            progressTableBody.innerHTML = `<tr><td colspan="${habits.length + 1}" class="text-center text-muted py-4">Sin registros históricos aún.</td></tr>`;
            return;
        }

        // 3. Generar Filas por cada fecha
        allDates.forEach(date => {
            const tr = document.createElement('tr');
            
            // Detectar si la fecha es fin de semana (Sábado = 6, Domingo = 0)
            const d = new Date(date + "T00:00:00");
            const dayOfWeek = d.getDay();
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                tr.classList.add('weekend-row');
            }

            tr.innerHTML = `<td class="text-start small fw-bold text-nowrap">${date}</td>`;
            
            habits.forEach((habit, hIndex) => {
                const isCompleted = habit.dates.includes(date);
                const td = document.createElement('td');
                td.innerHTML = `
                    <input class="form-check-input" type="checkbox" 
                        ${isCompleted ? 'checked' : ''} 
                        onchange="toggleHabitByDate(${hIndex}, '${date}')">
                `;
                tr.appendChild(td);
            });
            progressTableBody.appendChild(tr);
        });

        // Actualizar el gráfico cada vez que se renderiza la tabla
        renderChart();
    };

    const renderHabits = () => {
        const selectedDate = dateSelect.value;
        habitList.innerHTML = '';
        habits.forEach((habit, index) => {
            const isCompletedOnDate = habit.dates.includes(selectedDate);
            const li = document.createElement('li');
            li.className = `list-group-item d-flex justify-content-between align-items-center habit-item ${isCompletedOnDate ? 'habit-completed' : ''}`;
            
            // Usamos innerHTML para la estructura estática, pero textContent para datos del usuario (Seguridad XSS)
            li.innerHTML = `
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" ${isCompletedOnDate ? 'checked' : ''} id="check-${index}">
                    <label class="form-check-label ms-2" for="check-${index}">
                        <span class="habit-name-display"></span>
                    </label>
                </div>
                <button class="btn btn-sm btn-delete text-danger" title="Eliminar">
                    <i class="bi bi-trash3"></i>
                </button>
            `;

            // Asignación segura del texto
            li.querySelector('.habit-name-display').textContent = habit.name;

            // Eventos
            li.querySelector('input').addEventListener('change', () => toggleHabit(index));
            li.querySelector('.btn-delete').addEventListener('click', () => deleteHabit(index));
            
            habitList.appendChild(li);
        });

        // Actualizar también la tabla de historial
        renderProgressTable();
    };

    const toggleHabitByDate = (habitIndex, date) => {
        const dateIndex = habits[habitIndex].dates.indexOf(date);
        
        if (dateIndex === -1) {
            habits[habitIndex].dates.push(date);
        } else {
            habits[habitIndex].dates.splice(dateIndex, 1);
        }
        renderHabits();
    };

    // Exponer la función al objeto window para que sea accesible desde el HTML generado dinámicamente
    window.toggleHabitByDate = toggleHabitByDate;

    const generateMonthDates = () => {
        if (!dateSelect.value) return;
        // Sincronizar la matriz con el mes de la fecha seleccionada arriba
        currentTableDate = new Date(dateSelect.value + "T00:00:00");
        renderHabits();
    };

    const addHabit = () => {
        let name = habitInput.value.trim();
        if (name) {
            // Mitigación de CSV Injection: si empieza por carácter de fórmula, escapar con comilla
            if (['=', '+', '-', '@'].includes(name[0])) {
                name = "'" + name;
            }
            habits.push({ name, dates: [] });
            habitInput.value = '';
            renderHabits();
        }
    };

    const toggleHabit = (index) => {
        toggleHabitByDate(index, dateSelect.value);
    };

    const deleteHabit = (index) => {
        habits.splice(index, 1);
        renderHabits();
    };

    // --- EVENT LISTENERS ---

    addHabitBtn.addEventListener('click', addHabit);
    
    habitInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addHabit();
    });

    exportBtn.addEventListener('click', downloadCSV);
    
    generateMonthBtn.addEventListener('click', generateMonthDates);

    document.getElementById('prevMonthBtn').addEventListener('click', () => {
        currentTableDate.setMonth(currentTableDate.getMonth() - 1);
        renderProgressTable();
    });

    document.getElementById('nextMonthBtn').addEventListener('click', () => {
        currentTableDate.setMonth(currentTableDate.getMonth() + 1);
        renderProgressTable();
    });
    
    dateSelect.addEventListener('change', renderHabits);

    csvFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                habits = parseCSV(event.target.result);
                renderHabits();
            } catch (error) {
                alert("Error al procesar el archivo CSV. Asegúrate de que el formato sea correcto.");
            }
        };
        reader.readAsText(file);
    });
});
