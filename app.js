// MEMORI PERMANEN: Menyimpan data produk dan log aktivitas terpisah
let inventoryData = JSON.parse(localStorage.getItem('campus_inventory_data')) || [];
let outLogs = JSON.parse(localStorage.getItem('campus_out_logs')) || [];

const tableBody = document.getElementById('inventory-table-body');
const logTableBody = document.getElementById('log-table-body');
const form = document.getElementById('inventory-form');
const outForm = document.getElementById('out-form');
const selectProduct = document.getElementById('out-prod-id');

// Elemen Modal Edit
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');

// Fungsi Pembantu Amankan Data ke LocalStorage
function saveData() {
    localStorage.setItem('campus_inventory_data', JSON.stringify(inventoryData));
    localStorage.setItem('campus_out_logs', JSON.stringify(outLogs));
}

function getStatusText(stock) {
    if (stock === 0) return 'Habis Total';
    if (stock < 50) return 'Kritis (Restock!)';
    return 'Aman';
}

// Fungsi Memperbarui Pilihan Dropdown pada Form Barang Keluar
function updateDropdownOptions() {
    // Sisakan option default pertama
    selectProduct.innerHTML = '<option value="">-- Pilih Barang --</option>';
    inventoryData.forEach(item => {
        if (item.stock > 0) {
            const opt = document.createElement('option');
            opt.value = item.id;
            opt.innerText = `${item.name} (Sisa: ${item.stock})`;
            selectProduct.appendChild(opt);
        }
    });
}

// Fungsi Render Utama DOM (Tabel Utama + Tabel Log Keluar)
function updateDOM() {
    // 1. Kalkulasi Statistik Dashboard
    const totalVarian = inventoryData.length;
    const totalStok = inventoryData.reduce((sum, item) => sum + item.stock, 0);
    const totalKritis = inventoryData.filter(item => item.stock > 0 && item.stock < 50).length;
    const totalHabis = inventoryData.filter(item => item.stock === 0).length;

    document.getElementById('total-varian').innerText = totalVarian;
    document.getElementById('total-stok').innerText = totalStok;
    document.getElementById('stok-kritis').innerText = totalKritis;
    document.getElementById('stok-habis').innerText = totalHabis;

    // 2. Render Tabel Barang Utama
    tableBody.innerHTML = '';
    if (inventoryData.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-slate-400 font-medium">Belum ada merchandise terdaftar. Silakan tambah barang di sebelah kiri.</td></tr>`;
    } else {
        inventoryData.forEach(item => {
            let statusBadge = `<span class="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded-sm">Aman</span>`;
            let rowBg = '';
            
            if (item.stock === 0) {
                statusBadge = `<span class="bg-rose-100 text-rose-800 text-xs font-semibold px-2.5 py-0.5 rounded-sm">Habis total</span>`;
                rowBg = 'bg-rose-50/50';
            } else if (item.stock < 50) {
                statusBadge = `<span class="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-sm">Kritis</span>`;
                rowBg = 'bg-amber-50/50';
            }

            const tr = document.createElement('tr');
            tr.className = `${rowBg} transition hover:bg-slate-50`;
            tr.innerHTML = `
                <td class="py-4 px-6 font-semibold text-slate-900">${item.name}</td>
                <td class="py-4 px-6 text-center font-bold">${item.stock}</td>
                <td class="py-4 px-6">${statusBadge}</td>
                <td class="py-4 px-6">
                    <div class="flex items-center justify-center gap-2">
                        <button onclick="adjustStock(${item.id}, 1)" class="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer" title="Tambah Stok (+1)">
                            <i class="fa-solid fa-plus text-xs"></i>
                        </button>
                        <button onclick="openEditModal(${item.id})" class="text-amber-600 hover:bg-amber-50 w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer" title="Edit Detail">
                            <i class="fa-solid fa-pen-to-square text-xs"></i>
                        </button>
                        <button onclick="deleteProduct(${item.id})" class="text-rose-500 hover:bg-rose-50 w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer" title="Hapus Barang">
                            <i class="fa-solid fa-trash-can text-xs"></i>
                        </button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    }

    // 3. Render Tabel Log Riwayat Barang Keluar
    logTableBody.innerHTML = '';
    if (outLogs.length === 0) {
        logTableBody.innerHTML = `<tr><td colspan="5" class="text-center py-6 text-slate-400">Belum ada riwayat distribusi barang keluar.</td></tr>`;
    } else {
        // Tampilkan logs terbaru di baris paling atas (Reverse list)
        [...outLogs].reverse().forEach(log => {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-slate-50 transition";
            tr.innerHTML = `
                <td class="py-3 px-6 text-slate-500 text-xs">${log.date}</td>
                <td class="py-3 px-6 font-medium text-slate-900">${log.productName}</td>
                <td class="py-3 px-6 text-center font-bold text-rose-600">-${log.qty}</td>
                <td class="py-3 px-6 font-semibold text-slate-700">${log.pic}</td>
                <td class="py-3 px-6 text-slate-600 italic">"${log.reason}"</td>
            `;
            logTableBody.appendChild(tr);
        });
    }

    // Perbarui opsi pilihan barang di form kanan
    updateDropdownOptions();
}

// Operasi 1: Tambah Produk Baru
form.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('prod-name').value;
    const stock = parseInt(document.getElementById('prod-stock').value);

    inventoryData.push({ id: Date.now(), name, stock });
    form.reset();
    saveData();
    updateDOM();
});

// Operasi 2: Form Mutasi Masuk Cepat (+1)
function adjustStock(id, amount) {
    const product = inventoryData.find(p => p.id === id);
    if (product) {
        product.stock += amount;
        saveData();
        updateDOM();
    }
}

// Operasi 3: AKSI UTAMA - MEMPROSES BARANG KELUAR BER-PIC & BER-ALASAN
outForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('out-prod-id').value);
    const qty = parseInt(document.getElementById('out-qty').value);
    const pic = document.getElementById('out-pic').value;
    const reason = document.getElementById('out-reason').value;

    const product = inventoryData.find(p => p.id === id);
    if (!product) return;

    if (product.stock < qty) {
        alert(`Gagal, Tuan Muda! Sisa stok untuk "${product.name}" hanya tinggal ${product.stock} unit. Tidak mencukupi permintaan keluar (${qty} unit).`);
        return;
    }

    // Kurangi stok barang asli secara otomatis
    product.stock -= qty;

    // Catat ke log riwayat barang keluar
    const now = new Date();
    const formattedDate = `${now.toLocaleDateString('id-ID')} | ${now.toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}`;
    
    outLogs.push({
        id: Date.now(),
        productName: product.name,
        qty: qty,
        pic: pic,
        reason: reason,
        date: formattedDate
    });

    outForm.reset();
    saveData();
    updateDOM();
});

// Operasi 4: Buka & Tutup Modal Edit
function openEditModal(id) {
    const product = inventoryData.find(p => p.id === id);
    if (product) {
        document.getElementById('edit-prod-id').value = product.id;
        document.getElementById('edit-prod-name').value = product.name;
        document.getElementById('edit-prod-stock').value = product.stock;
        editModal.classList.remove('hidden');
    }
}
function closeEditModal() {
    editModal.classList.add('hidden');
    editForm.reset();
}

// Operasi 5: Simpan Hasil Edit
editForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('edit-prod-id').value);
    const updatedName = document.getElementById('edit-prod-name').value;
    const updatedStock = parseInt(document.getElementById('edit-prod-stock').value);

    const product = inventoryData.find(p => p.id === id);
    if (product) {
        product.name = updatedName;
        product.stock = updatedStock;
        saveData();
        updateDOM();
        closeEditModal();
    }
});

// Operasi 6: Hapus Produk
function deleteProduct(id) {
    if (confirm("Apakah Tuan Muda yakin ingin menghapus merchandise ini dari sistem?")) {
        inventoryData = inventoryData.filter(p => p.id !== id);
        saveData();
        updateDOM();
    }
}

// Operasi 7: Unduh Laporan Stock Opname (.CSV)
function downloadStockReport() {
    if (inventoryData.length === 0) {
        alert("Gagal mengunduh, Tuan Muda. Belum ada data.");
        return;
    }
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Nama Barang,Jumlah Stok,Status Ketersediaan\n";
    inventoryData.forEach(item => {
        csvContent += `"${item.name}",${item.stock},${getStatusText(item.stock)}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_Stock_Opname_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Inisialisasi Pertama Kali Web Dibuka
updateDOM();
