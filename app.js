// MEMORI PERMANEN: Mengambil data dari localStorage jika ada, jika tidak ada mulai dari array kosong []
let inventoryData = JSON.parse(localStorage.getItem('campus_inventory_data')) || [];

const tableBody = document.getElementById('inventory-table-body');
const form = document.getElementById('inventory-form');
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');

// Fungsi Pembantu untuk Mengunci Data ke LocalStorage secara Otomatis
function saveData() {
    localStorage.setItem('campus_inventory_data', JSON.stringify(inventoryData));
}

// Fungsi Mendapatkan Teks Status Gudang untuk Laporan
function getStatusText(stock) {
    if (stock === 0) return 'Habis Total';
    if (stock < 10) return 'Kritis (Restock!)';
    return 'Aman';
}

// Fungsi Render Ulang Tampilan Dashboard dan Tabel
function updateDOM() {
    // 1. Kalkulasi Statistik Dashboard
    const totalVarian = inventoryData.length;
    const totalStok = inventoryData.reduce((sum, item) => sum + item.stock, 0);
    const totalKritis = inventoryData.filter(item => item.stock > 0 && item.stock < 10).length;
    const totalHabis = inventoryData.filter(item => item.stock === 0).length;

    // Tulis ke HTML Dashboard
    document.getElementById('total-varian').innerText = totalVarian;
    document.getElementById('total-stok').innerText = totalStok;
    document.getElementById('stok-kritis').innerText = totalKritis;
    document.getElementById('stok-habis').innerText = totalHabis;

    // 2. Render Baris Tabel Barang
    tableBody.innerHTML = '';
    
    if (inventoryData.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-slate-400 font-medium">Belum ada merchandise terdaftar. Silakan tambah barang di atas.</td></tr>`;
        return;
    }

    inventoryData.forEach(item => {
        let statusBadge = `<span class="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded-sm">Aman</span>`;
        let rowBg = '';
        
        if (item.stock === 0) {
            statusBadge = `<span class="bg-rose-100 text-rose-800 text-xs font-semibold px-2.5 py-0.5 rounded-sm">Habis total</span>`;
            rowBg = 'bg-rose-50/50';
        } else if (item.stock < 10) {
            statusBadge = `<span class="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-sm">Kritis (Restock!)</span>`;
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
                    <button onclick="adjustStock(${item.id}, -1)" class="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer" title="Kurangi Stok (-1)">
                        <i class="fa-solid fa-minus text-xs"></i>
                    </button>
                    <button onclick="openEditModal(${item.id})" class="text-amber-600 hover:bg-amber-50 w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer" title="Edit Detail Barang">
                        <i class="fa-solid fa-pen-to-square text-xs"></i>
                    </button>
                    <button onclick="deleteProduct(${item.id})" class="text-rose-500 hover:bg-rose-50 w-8 h-8 rounded-lg flex items-center justify-center transition ml-1 cursor-pointer" title="Hapus Barang">
                        <i class="fa-solid fa-trash-can text-xs"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

// Operasi 1: Tambah Produk Baru via Form Utama
form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('prod-name').value;
    const stock = parseInt(document.getElementById('prod-stock').value);

    const newProduct = {
        id: Date.now(),
        name: name,
        stock: stock
    };

    inventoryData.push(newProduct);
    form.reset();
    saveData(); // Amankan data
    updateDOM();
});

// Operasi 2: Modifikasi Stok Cepat (+1 / -1)
function adjustStock(id, amount) {
    const product = inventoryData.find(p => p.id === id);
    if (product) {
        if (product.stock + amount < 0) {
            alert(`Gagal, Tuan Muda! Stok "${product.name}" sudah kosong.`);
            return;
        }
        product.stock += amount;
        saveData(); // Amankan data
        updateDOM();
    }
}

// Operasi 3: Membuka Modal Edit
function openEditModal(id) {
    const product = inventoryData.find(p => p.id === id);
    if (product) {
        document.getElementById('edit-prod-id').value = product.id;
        document.getElementById('edit-prod-name').value = product.name;
        document.getElementById('edit-prod-stock').value = product.stock;
        editModal.classList.remove('hidden');
    }
}

// Operasi 4: Menutup Modal Edit
function closeEditModal() {
    editModal.classList.add('hidden');
    editForm.reset();
}

// Operasi 5: Menyimpan Perubahan Hasil Edit
editForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('edit-prod-id').value);
    const updatedName = document.getElementById('edit-prod-name').value;
    const updatedStock = parseInt(document.getElementById('edit-prod-stock').value);

    const product = inventoryData.find(p => p.id === id);
    if (product) {
        product.name = updatedName;
        product.stock = updatedStock;
        saveData(); // Amankan data
        updateDOM();
        closeEditModal();
    }
});

// Operasi 6: Hapus Produk dari List
function deleteProduct(id) {
    if (confirm("Apakah Tuan Muda yakin ingin menghapus merchandise ini dari sistem?")) {
        inventoryData = inventoryData.filter(p => p.id !== id);
        saveData(); // Amankan data
        updateDOM();
    }
}

// OPERASI 7: FITUR BARU - UNDUH LAPORAN STOCK OPNAME (.CSV)
function downloadStockReport() {
    if (inventoryData.length === 0) {
        alert("Gagal mengunduh, Tuan Muda. Belum ada data barang di dalam gudang.");
        return;
    }

    // Header Kolom di Excel
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Nama Barang,Jumlah Stok,Status Ketersediaan\n";

    // Menyusun baris demi baris data barang
    inventoryData.forEach(item => {
        const status = getStatusText(item.stock);
        // Bungkus nama barang dengan tanda kutip untuk mencegah eror jika ada karakter koma
        csvContent += `"${item.name}",${item.stock},${status}\n`;
    });

    // Proses pembuatan berkas otomatis oleh browser
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    
    // Memberikan nama file rapi dengan stempel waktu saat ini
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.setAttribute("download", `Laporan_Stock_Opname_${dateStamp}.csv`);
    
    document.body.appendChild(link);
    link.click(); // Trigger unduh otomatis
    document.body.removeChild(link);
}

// Jalankan render perdana saat web dibuka
updateDOM();