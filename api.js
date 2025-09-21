// Complete API Configuration and Functions
const API_BASE_URL = 'http://localhost/homeland-enterprises/api';

// Global Variables
let medicines = [];
let sales = [];
let purchases = [];
let invoices = [];
let currentInvoiceId = 1;
let charts = {};

// API Helper Class
class API {
    static async makeRequest(url, options = {}) {
        try {
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            // Return mock data if API fails
            return this.getMockData(url);
        }
    }

    // Mock data for testing without backend
    static getMockData(url) {
        if (url.includes('medicines.php')) {
            return {
                records: [
                    {
                        id: 1,
                        name: "Amoxicillin",
                        category: "Antibiotics",
                        quantity: 50,
                        unit_price: 25.00,
                        supplier: "MedSupply Co",
                        expiry_date: "2024-12-31"
                    },
                    {
                        id: 2,
                        name: "Vitamin B Complex",
                        category: "Vitamins",
                        quantity: 8,
                        unit_price: 15.00,
                        supplier: "Health Plus",
                        expiry_date: "2024-06-15"
                    }
                ]
            };
        } else if (url.includes('sales.php')) {
            return {
                records: [
                    {
                        id: 1,
                        customer_name: "Ali Ahmed",
                        customer_phone: "0301-1234567",
                        medicine_id: 1,
                        medicine_name: "Amoxicillin",
                        quantity: 10,
                        unit_price: 30.00,
                        total_amount: 300.00,
                        sale_date: "2024-01-15"
                    }
                ]
            };
        } else if (url.includes('purchases.php')) {
            return {
                records: [
                    {
                        id: 1,
                        supplier_name: "MedSupply Co",
                        medicine_id: 1,
                        medicine_name: "Amoxicillin",
                        quantity: 100,
                        unit_price: 20.00,
                        total_amount: 2000.00,
                        purchase_date: "2024-01-10"
                    }
                ]
            };
        }
        return { records: [] };
    }

    // Medicine API Methods
    static async getMedicines() {
        return await this.makeRequest(`${API_BASE_URL}/medicines.php`);
    }

    static async createMedicine(medicineData) {
        try {
            return await this.makeRequest(`${API_BASE_URL}/medicines.php`, {
                method: 'POST',
                body: JSON.stringify(medicineData)
            });
        } catch (error) {
            // Simulate success for demo
            return { message: "Medicine added successfully" };
        }
    }

    static async deleteMedicine(id) {
        try {
            return await this.makeRequest(`${API_BASE_URL}/medicines.php`, {
                method: 'DELETE',
                body: JSON.stringify({ id })
            });
        } catch (error) {
            return { message: "Medicine deleted successfully" };
        }
    }

    // Sales API Methods
    static async getSales(startDate = null, endDate = null) {
        let url = `${API_BASE_URL}/sales.php`;
        if (startDate && endDate) {
            url += `?start_date=${startDate}&end_date=${endDate}`;
        }
        return await this.makeRequest(url);
    }

    static async createSale(saleData) {
        try {
            return await this.makeRequest(`${API_BASE_URL}/sales.php`, {
                method: 'POST',
                body: JSON.stringify(saleData)
            });
        } catch (error) {
            return { message: "Sale recorded successfully" };
        }
    }

    static async deleteSale(id) {
        try {
            return await this.makeRequest(`${API_BASE_URL}/sales.php`, {
                method: 'DELETE',
                body: JSON.stringify({ id })
            });
        } catch (error) {
            return { message: "Sale deleted successfully" };
        }
    }

    // Purchase API Methods
    static async getPurchases(startDate = null, endDate = null) {
        let url = `${API_BASE_URL}/purchases.php`;
        if (startDate && endDate) {
            url += `?start_date=${startDate}&end_date=${endDate}`;
        }
        return await this.makeRequest(url);
    }

    static async createPurchase(purchaseData) {
        try {
            return await this.makeRequest(`${API_BASE_URL}/purchases.php`, {
                method: 'POST',
                body: JSON.stringify(purchaseData)
            });
        } catch (error) {
            return { message: "Purchase recorded successfully" };
        }
    }

    static async deletePurchase(id) {
        try {
            return await this.makeRequest(`${API_BASE_URL}/purchases.php`, {
                method: 'DELETE',
                body: JSON.stringify({ id })
            });
        } catch (error) {
            return { message: "Purchase deleted successfully" };
        }
    }
}

// Notification System
function showNotification(message, type = 'info', duration = 5000) {
    // Create notification container if it doesn't exist
    let container = document.getElementById('notificationContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notificationContainer';
        container.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 3000;
            max-width: 350px;
        `;
        document.body.appendChild(container);
    }

    const notification = document.createElement('div');
    notification.style.cssText = `
        background: white;
        padding: 1rem;
        margin-bottom: 0.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        border-left: 4px solid ${type === 'error' ? '#e74c3c' : type === 'success' ? '#27ae60' : '#f39c12'};
        transform: translateX(100%);
        transition: all 0.3s ease;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
                <strong>${type === 'error' ? '⚠️ Error' : type === 'success' ? '✅ Success' : 'ℹ️ Info'}</strong>
                <div>${message}</div>
            </div>
            <span onclick="this.parentElement.parentElement.remove()" style="cursor: pointer; font-size: 1.2rem;">&times;</span>
        </div>
    `;

    container.appendChild(notification);
    
    // Show notification
    setTimeout(() => notification.style.transform = 'translateX(0)', 100);
    
    // Auto remove
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing application...');
    loadAllData();
    setCurrentDate();
    initializeEventListeners();
    initializeCharts();
    showNotification('Welcome to Homeland Enterprises!', 'success');
});

// Initialize Event Listeners
function initializeEventListeners() {
    // Medicine Form
    const medicineForm = document.getElementById('medicineForm');
    if (medicineForm) {
        medicineForm.addEventListener('submit', handleMedicineSubmit);
    }

    // Sales Form
    const salesForm = document.getElementById('salesForm');
    if (salesForm) {
        salesForm.addEventListener('submit', handleSalesSubmit);
    }

    // Purchase Form
    const purchaseForm = document.getElementById('purchaseForm');
    if (purchaseForm) {
        purchaseForm.addEventListener('submit', handlePurchaseSubmit);
    }

    // Invoice Form
    const invoiceForm = document.getElementById('invoiceForm');
    if (invoiceForm) {
        invoiceForm.addEventListener('submit', handleInvoiceSubmit);
    }
}

// Load all data from API
async function loadAllData() {
    try {
        showNotification('Loading data...', 'info', 2000);
        
        // Load medicines
        const medicineResponse = await API.getMedicines();
        medicines = medicineResponse.records || [];
        
        // Load sales
        const salesResponse = await API.getSales();
        sales = salesResponse.records || [];
        
        // Load purchases
        const purchaseResponse = await API.getPurchases();
        purchases = purchaseResponse.records || [];
        
        console.log('Data loaded:', { medicines: medicines.length, sales: sales.length, purchases: purchases.length });
        
        updateStats();
        updateMedicineOptions();
        refreshTables();
        updateCharts();
        checkExpiryAlerts();
        
        showNotification('Data loaded successfully!', 'success');
    } catch (error) {
        console.error('Error loading data:', error);
        showNotification('Using demo data - check your database connection', 'info');
    }
}

// Section Navigation - FIXED
function showSection(sectionId) {
    console.log('Showing section:', sectionId);
    
    // Update sidebar active state
    document.querySelectorAll('.sidebar-menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Find and activate the clicked menu item
    const clickedItem = Array.from(document.querySelectorAll('.sidebar-menu-item')).find(item => {
        return item.textContent.toLowerCase().includes(sectionId.toLowerCase()) ||
               item.onclick?.toString().includes(sectionId);
    });
    if (clickedItem) {
        clickedItem.classList.add('active');
    }
    
    // Update page title
    const titles = {
        'home': 'Dashboard',
        'inventory': 'Inventory Management',
        'sales': 'Sales Management',
        'purchases': 'Purchase Management',
        'invoices': 'Invoice Generation',
        'reports': 'Business Reports'
    };
    
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
        pageTitle.textContent = titles[sectionId] || 'Dashboard';
    }
    
    // Show/hide sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        console.log('Section activated:', sectionId);
    } else {
        console.error('Section not found:', sectionId);
    }
    
    // Refresh data for specific sections
    if (sectionId !== 'home') {
        refreshTables();
    }
    
    if (sectionId === 'invoices') {
        displayInvoicesList();
    }
}

// Form Handlers
async function handleMedicineSubmit(e) {
    e.preventDefault();
    
    const medicineData = {
        name: document.getElementById('medicineName').value.trim(),
        category: document.getElementById('category').value,
        quantity: parseInt(document.getElementById('quantity').value),
        unit_price: parseFloat(document.getElementById('unitPrice').value),
        supplier: document.getElementById('supplier').value.trim(),
        expiry_date: document.getElementById('expiryDate').value
    };

    console.log('Submitting medicine:', medicineData);

    try {
        await API.createMedicine(medicineData);
        showNotification('Medicine added successfully!', 'success');
        e.target.reset();
        
        // Add to local data for immediate update
        medicines.push({
            id: medicines.length + 1,
            ...medicineData
        });
        
        updateStats();
        updateMedicineOptions();
        refreshTables();
        
    } catch (error) {
        showNotification('Error adding medicine: ' + error.message, 'error');
    }
}

async function handleSalesSubmit(e) {
    e.preventDefault();
    
    const saleData = {
        customer_name: document.getElementById('customerName').value.trim(),
        customer_phone: document.getElementById('customerPhone').value.trim(),
        medicine_id: parseInt(document.getElementById('salesMedicine').value),
        quantity: parseInt(document.getElementById('salesQuantity').value),
        unit_price: parseFloat(document.getElementById('salesPrice').value),
        sale_date: document.getElementById('salesDate').value
    };

    console.log('Submitting sale:', saleData);

    try {
        await API.createSale(saleData);
        showNotification('Sale recorded successfully!', 'success');
        e.target.reset();
        setCurrentDate();
        
        // Add to local data
        const medicine = medicines.find(m => m.id === saleData.medicine_id);
        sales.push({
            id: sales.length + 1,
            ...saleData,
            medicine_name: medicine?.name || 'Unknown',
            total_amount: saleData.quantity * saleData.unit_price
        });
        
        updateStats();
        refreshTables();
        
    } catch (error) {
        showNotification('Error recording sale: ' + error.message, 'error');
    }
}

async function handlePurchaseSubmit(e) {
    e.preventDefault();
    
    const purchaseData = {
        supplier_name: document.getElementById('supplierName').value.trim(),
        medicine_id: parseInt(document.getElementById('purchaseMedicine').value),
        quantity: parseInt(document.getElementById('purchaseQuantity').value),
        unit_price: parseFloat(document.getElementById('purchasePrice').value),
        purchase_date: document.getElementById('purchaseDate').value
    };

    console.log('Submitting purchase:', purchaseData);

    try {
        await API.createPurchase(purchaseData);
        showNotification('Purchase recorded successfully!', 'success');
        e.target.reset();
        setCurrentDate();
        
        // Add to local data
        const medicine = medicines.find(m => m.id === purchaseData.medicine_id);
        purchases.push({
            id: purchases.length + 1,
            ...purchaseData,
            medicine_name: medicine?.name || 'Unknown',
            total_amount: purchaseData.quantity * purchaseData.unit_price
        });
        
        updateStats();
        refreshTables();
        
    } catch (error) {
        showNotification('Error recording purchase: ' + error.message, 'error');
    }
}

function handleInvoiceSubmit(e) {
    e.preventDefault();
    generateInvoice();
}

// Delete Functions
async function deleteMedicine(id) {
    if (confirm('Are you sure you want to delete this medicine?')) {
        try {
            await API.deleteMedicine(id);
            medicines = medicines.filter(m => m.id !== id);
            showNotification('Medicine deleted successfully!', 'success');
            updateStats();
            updateMedicineOptions();
            refreshTables();
        } catch (error) {
            showNotification('Error deleting medicine: ' + error.message, 'error');
        }
    }
}

async function deleteSale(id) {
    if (confirm('Are you sure you want to delete this sale?')) {
        try {
            await API.deleteSale(id);
            sales = sales.filter(s => s.id !== id);
            showNotification('Sale deleted successfully!', 'success');
            updateStats();
            refreshTables();
        } catch (error) {
            showNotification('Error deleting sale: ' + error.message, 'error');
        }
    }
}

async function deletePurchase(id) {
    if (confirm('Are you sure you want to delete this purchase?')) {
        try {
            await API.deletePurchase(id);
            purchases = purchases.filter(p => p.id !== id);
            showNotification('Purchase deleted successfully!', 'success');
            updateStats();
            refreshTables();
        } catch (error) {
            showNotification('Error deleting purchase: ' + error.message, 'error');
        }
    }
}

// Update Statistics
function updateStats() {
    console.log('Updating stats...');
    
    const totalMedicinesEl = document.getElementById('totalMedicines');
    if (totalMedicinesEl) {
        totalMedicinesEl.textContent = medicines.length;
    }
    
    const totalSalesValue = sales.reduce((sum, sale) => sum + parseFloat(sale.total_amount || 0), 0);
    const totalSalesEl = document.getElementById('totalSales');
    if (totalSalesEl) {
        totalSalesEl.textContent = `PKR ${totalSalesValue.toLocaleString()}`;
    }
    
    const totalPurchasesValue = purchases.reduce((sum, purchase) => sum + parseFloat(purchase.total_amount || 0), 0);
    const totalPurchasesEl = document.getElementById('totalPurchases');
    if (totalPurchasesEl) {
        totalPurchasesEl.textContent = `PKR ${totalPurchasesValue.toLocaleString()}`;
    }
    
    const lowStockItems = medicines.filter(medicine => parseInt(medicine.quantity) < 10).length;
    const lowStockEl = document.getElementById('lowStockItems');
    if (lowStockEl) {
        lowStockEl.textContent = lowStockItems;
    }
    
    const grossProfit = totalSalesValue - totalPurchasesValue;
    const grossProfitEl = document.getElementById('grossProfit');
    if (grossProfitEl) {
        grossProfitEl.textContent = `PKR ${grossProfit.toLocaleString()}`;
    }
    
    const inventoryValue = medicines.reduce((sum, medicine) => 
        sum + (parseFloat(medicine.quantity) * parseFloat(medicine.unit_price)), 0);
    const inventoryValueEl = document.getElementById('inventoryValue');
    if (inventoryValueEl) {
        inventoryValueEl.textContent = `PKR ${inventoryValue.toLocaleString()}`;
    }
}

// Table Refresh Functions
function refreshTables() {
    refreshInventoryTable();
    refreshSalesTable();
    refreshPurchaseTable();
}

function refreshInventoryTable() {
    const tbody = document.querySelector('#inventoryTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    medicines.forEach(medicine => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${medicine.name}</td>
            <td>${medicine.category}</td>
            <td><span style="color: ${parseInt(medicine.quantity) < 10 ? '#e74c3c' : '#27ae60'}; font-weight: bold;">${medicine.quantity}</span></td>
            <td>PKR ${parseFloat(medicine.unit_price).toLocaleString()}</td>
            <td>${medicine.supplier}</td>
            <td>${medicine.expiry_date}</td>
            <td>
                <button class="btn btn-danger" onclick="deleteMedicine(${medicine.id})" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                    🗑️ Delete
                </button>
            </td>
        `;
        
        // Highlight low stock and expiring items
        if (parseInt(medicine.quantity) < 10) {
            row.style.background = '#fff5f5';
        }
        
        const expiryDate = new Date(medicine.expiry_date);
        const today = new Date();
        const daysDiff = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysDiff <= 30 && daysDiff > 0) {
            row.style.background = '#fffbf0';
        } else if (daysDiff <= 0) {
            row.style.background = '#fff0f0';
        }
    });
}

function refreshSalesTable() {
    const tbody = document.querySelector('#salesTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    sales.forEach(sale => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${sale.sale_date}</td>
            <td>${sale.customer_name}</td>
            <td>${sale.medicine_name || 'N/A'}</td>
            <td>${sale.quantity}</td>
            <td>PKR ${parseFloat(sale.unit_price).toLocaleString()}</td>
            <td>PKR ${parseFloat(sale.total_amount).toLocaleString()}</td>
            <td>
                <button class="btn" onclick="generateSaleInvoice(${sale.id})" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                    📄 Invoice
                </button>
                <button class="btn btn-danger" onclick="deleteSale(${sale.id})" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                    🗑️ Delete
                </button>
            </td>
        `;
    });
}

function refreshPurchaseTable() {
    const tbody = document.querySelector('#purchaseTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    purchases.forEach(purchase => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${purchase.purchase_date}</td>
            <td>${purchase.supplier_name}</td>
            <td>${purchase.medicine_name || 'N/A'}</td>
            <td>${purchase.quantity}</td>
            <td>PKR ${parseFloat(purchase.unit_price).toLocaleString()}</td>
            <td>PKR ${parseFloat(purchase.total_amount).toLocaleString()}</td>
            <td>
                <button class="btn btn-danger" onclick="deletePurchase(${purchase.id})" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                    🗑️ Delete
                </button>
            </td>
        `;
    });
}

// Utility Functions
function updateMedicineOptions() {
    const salesSelect = document.getElementById('salesMedicine');
    const purchaseSelect = document.getElementById('purchaseMedicine');
    
    if (salesSelect) {
        salesSelect.innerHTML = '<option value="">Select Medicine</option>';
        medicines.forEach(medicine => {
            salesSelect.innerHTML += `<option value="${medicine.id}">${medicine.name} - PKR ${parseFloat(medicine.unit_price).toLocaleString()} (Stock: ${medicine.quantity})</option>`;
        });
    }
    
    if (purchaseSelect) {
        purchaseSelect.innerHTML = '<option value="">Select Medicine</option>';
        medicines.forEach(medicine => {
            purchaseSelect.innerHTML += `<option value="${medicine.id}">${medicine.name}</option>`;
        });
    }
}

function setCurrentDate() {
    const today = new Date().toISOString().split('T')[0];
    const dateInputs = ['salesDate', 'purchaseDate', 'reportStartDate', 'reportEndDate'];
    dateInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) input.value = today;
    });
}

// Expiry Alert System
function checkExpiryAlerts() {
    const today = new Date();
    let alertCount = 0;
    
    medicines.forEach(medicine => {
        const expiryDate = new Date(medicine.expiry_date);
        const daysDiff = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysDiff <= 0) {
            setTimeout(() => {
                showNotification(`${medicine.name} has expired!`, 'error', 8000);
            }, alertCount * 1000);
            alertCount++;
        } else if (daysDiff <= 30) {
            setTimeout(() => {
                showNotification(`${medicine.name} expires in ${daysDiff} days`, 'info', 8000);
            }, alertCount * 1000);
            alertCount++;
        }
        
        if (parseInt(medicine.quantity) < 10) {
            setTimeout(() => {
                showNotification(`Low stock alert: ${medicine.name} (${medicine.quantity} remaining)`, 'info', 8000);
            }, alertCount * 1000);
            alertCount++;
        }
    });
}

// Charts Initialization
function initializeCharts() {
    // Only initialize if Chart.js is available
    if (typeof Chart === 'undefined') {
        console.log('Chart.js not loaded, skipping charts');
        return;
    }

    // Sales vs Purchases Chart
    const ctx1 = document.getElementById('salesPurchasesChart');
    if (ctx1) {
        charts.salesPurchases = new Chart(ctx1.getContext('2d'), {
            type: 'bar',
            data: {
                labels: ['Sales', 'Purchases', 'Profit'],
                datasets: [{
                    label: 'Amount (PKR)',
                    data: [0, 0, 0],
                    backgroundColor: ['#27ae60', '#e74c3c', '#4a6baf'],
                    borderColor: ['#27ae60', '#e74c3c', '#4a6baf'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // Inventory Categories Chart
    const ctx2 = document.getElementById('inventoryChart');
    if (ctx2) {
        charts.inventory = new Chart(ctx2.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#4a6baf',
                        '#27ae60',
                        '#e74c3c',
                        '#f39c12',
                        '#9b59b6',
                        '#1abc9c'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
}

function updateCharts() {
    if (!charts.salesPurchases || !charts.inventory) return;
    
    // Update Sales vs Purchases Chart
    const totalSales = sales.reduce((sum, sale) => sum + parseFloat(sale.total_amount || 0), 0);
    const totalPurchases = purchases.reduce((sum, purchase) => sum + parseFloat(purchase.total_amount || 0), 0);
    const profit = totalSales - totalPurchases;
    
    charts.salesPurchases.data.datasets[0].data = [totalSales, totalPurchases, profit];
    charts.salesPurchases.update();

    // Update Inventory Categories Chart
    const categoryData = {};
    medicines.forEach(medicine => {
        if (categoryData[medicine.category]) {
            categoryData[medicine.category]++;
        } else {
            categoryData[medicine.category] = 1;
        }
    });

    charts.inventory.data.labels = Object.keys(categoryData);
    charts.inventory.data.datasets[0].data = Object.values(categoryData);
    charts.inventory.update();
}

// Invoice Management System
function addInvoiceItem() {
    const itemContainer = document.getElementById('invoiceItems');
    if (!itemContainer) return;
    
    const itemId = Date.now();
    
    const itemDiv = document.createElement('div');
    itemDiv.className = 'invoice-item';
    itemDiv.id = `invoice-item-${itemId}`;
    itemDiv.setAttribute('data-done', 'false');
    
    itemDiv.innerHTML = `
        <h4 style="margin-bottom: 1rem; color: #4a6baf;">Invoice Item ${document.querySelectorAll('#invoiceItems .invoice-item').length + 1}</h4>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
                <label>Medicine</label>
                <select class="invoice-medicine" required onchange="updateItemPrice(${itemId})">
                    <option value="">Select Medicine</option>
                    ${medicines.map(m => `<option value="${m.id}" data-price="${m.unit_price}">${m.name} - PKR ${parseFloat(m.unit_price).toLocaleString()}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Quantity</label>
                <input type="number" class="invoice-quantity" min="1" required onchange="calculateItemTotal(${itemId})" oninput="calculateItemTotal(${itemId})">
            </div>
            <div class="form-group">
                <label>Unit Price (PKR)</label>
                <input type="number" class="invoice-unit-price" readonly>
            </div>
            <div class="form-group">
                <label>Total (PKR)</label>
                <input type="number" class="invoice-item-total" readonly>
            </div>
        </div>
        <div style="margin-top: 1rem; display: flex; gap: 1rem;">
            <button type="button" class="btn btn-danger" onclick="removeInvoiceItem(${itemId})">
                🗑️ Remove
            </button>
            <button type="button" class="btn btn-success" onclick="markItemDone(${itemId})" id="done-btn-${itemId}">
                ✅ Mark Done
            </button>
        </div>
        <div class="item-status" id="status-${itemId}" style="margin-top: 0.5rem; display: none;">
            <span style="color: green; font-weight: bold;">✅ Item Ready</span>
        </div>
    `;
    
    itemContainer.appendChild(itemDiv);
    updateInvoiceGrandTotal();
}

function markItemDone(itemId) {
    const itemDiv = document.getElementById(`invoice-item-${itemId}`);
    if (!itemDiv) return;
    
    const medicineSelect = itemDiv.querySelector('.invoice-medicine');
    const quantityInput = itemDiv.querySelector('.invoice-quantity');
    const statusDiv = itemDiv.querySelector(`#status-${itemId}`);
    const doneBtn = itemDiv.querySelector(`#done-btn-${itemId}`);
    
    if (!medicineSelect.value || !quantityInput.value || parseInt(quantityInput.value) <= 0) {
        showNotification('Please select medicine and enter quantity before marking as done.', 'error');
        return;
    }
    
    itemDiv.setAttribute('data-done', 'true');
    itemDiv.style.borderColor = '#28a745';
    itemDiv.style.background = '#f8fff8';
    statusDiv.style.display = 'block';
    doneBtn.textContent = '✅ Done';
    doneBtn.disabled = true;
    doneBtn.style.opacity = '0.6';
    
    medicineSelect.disabled = true;
    quantityInput.disabled = true;
    
    updateInvoiceGrandTotal();
    showNotification('Item marked as ready!', 'success', 2000);
}

function updateItemPrice(itemId) {
    const itemDiv = document.getElementById(`invoice-item-${itemId}`);
    if (!itemDiv) return;
    
    const medicineSelect = itemDiv.querySelector('.invoice-medicine');
    const unitPriceInput = itemDiv.querySelector('.invoice-unit-price');
    
    const selectedOption = medicineSelect.options[medicineSelect.selectedIndex];
    if (selectedOption.value) {
        const price = parseFloat(selectedOption.getAttribute('data-price'));
        unitPriceInput.value = price;
        calculateItemTotal(itemId);
    } else {
        unitPriceInput.value = '';
        const itemTotalInput = itemDiv.querySelector('.invoice-item-total');
        if (itemTotalInput) itemTotalInput.value = '';
        updateInvoiceGrandTotal();
    }
}

function calculateItemTotal(itemId) {
    const itemDiv = document.getElementById(`invoice-item-${itemId}`);
    if (!itemDiv) return;
    
    const quantity = parseInt(itemDiv.querySelector('.invoice-quantity').value) || 0;
    const unitPrice = parseFloat(itemDiv.querySelector('.invoice-unit-price').value) || 0;
    const total = quantity * unitPrice;
    
    const itemTotalInput = itemDiv.querySelector('.invoice-item-total');
    if (itemTotalInput) {
        itemTotalInput.value = total;
    }
    
    updateInvoiceGrandTotal();
}

function removeInvoiceItem(itemId) {
    if (confirm('Are you sure you want to remove this item?')) {
        const itemDiv = document.getElementById(`invoice-item-${itemId}`);
        if (itemDiv) {
            itemDiv.remove();
            updateInvoiceGrandTotal();
            renumberInvoiceItems();
        }
    }
}

function renumberInvoiceItems() {
    const items = document.querySelectorAll('#invoiceItems .invoice-item');
    items.forEach((item, index) => {
        const header = item.querySelector('h4');
        if (header) {
            header.textContent = `Invoice Item ${index + 1}`;
        }
    });
}

function updateInvoiceGrandTotal() {
    const itemTotals = document.querySelectorAll('.invoice-item-total');
    let grandTotal = 0;
    
    itemTotals.forEach(input => {
        grandTotal += parseFloat(input.value) || 0;
    });
    
    let totalDisplay = document.getElementById('invoice-grand-total');
    if (!totalDisplay) {
        totalDisplay = document.createElement('div');
        totalDisplay.id = 'invoice-grand-total';
        totalDisplay.style.cssText = `
            background: linear-gradient(135deg, #e8f4f8 0%, #f0f8ff 100%);
            border: 2px solid #4a6baf;
            border-radius: 12px;
            padding: 1.5rem;
            text-align: center;
            margin: 1rem 0;
            font-size: 1.3rem;
            font-weight: bold;
            color: #4a6baf;
        `;
        document.getElementById('invoiceItems').appendChild(totalDisplay);
    }
    
    totalDisplay.innerHTML = `Grand Total: PKR ${grandTotal.toLocaleString()}`;
}

// Generate Invoice Function
function generateInvoice() {
    const customer = document.getElementById('invoiceCustomer').value.trim();
    const address = document.getElementById('invoiceAddress').value.trim();
    const phone = document.getElementById('invoicePhone').value.trim();
    
    if (!customer) {
        showNotification('Please enter customer name', 'error');
        return;
    }
    
    const items = [];
    let grandTotal = 0;
    let hasValidItems = false;
    let incompleteItems = [];
    
    document.querySelectorAll('#invoiceItems .invoice-item').forEach((itemDiv, index) => {
        const medicineSelect = itemDiv.querySelector('.invoice-medicine');
        const quantityInput = itemDiv.querySelector('.invoice-quantity');
        const unitPriceInput = itemDiv.querySelector('.invoice-unit-price');
        const isDone = itemDiv.getAttribute('data-done') === 'true';
        
        if (medicineSelect && medicineSelect.value && quantityInput && quantityInput.value && unitPriceInput && unitPriceInput.value) {
            const medicineId = parseInt(medicineSelect.value);
            const medicine = medicines.find(m => m.id === medicineId);
            const quantity = parseInt(quantityInput.value);
            const unitPrice = parseFloat(unitPriceInput.value);
            const itemTotal = quantity * unitPrice;
            
            if (medicine && quantity > 0 && unitPrice > 0) {
                if (!isDone) {
                    incompleteItems.push(index + 1);
                } else {
                    items.push({
                        medicineId: medicineId,
                        medicineName: medicine.name,
                        quantity: quantity,
                        unitPrice: unitPrice,
                        total: itemTotal
                    });
                    
                    grandTotal += itemTotal;
                    hasValidItems = true;
                }
            }
        } else if (medicineSelect && medicineSelect.value) {
            incompleteItems.push(index + 1);
        }
    });
    
    if (incompleteItems.length > 0) {
        showNotification(`Please complete and mark as "Done" the following items: ${incompleteItems.join(', ')}`, 'error');
        return;
    }
    
    if (!hasValidItems) {
        showNotification('Please add at least one complete item to the invoice', 'error');
        return;
    }
    
    const invoice = {
        id: currentInvoiceId++,
        invoiceNumber: `INV-${String(Date.now()).slice(-6)}`,
        customer: customer,
        address: address,
        phone: phone,
        items: items,
        grandTotal: grandTotal,
        date: new Date().toLocaleDateString('en-GB'),
        time: new Date().toLocaleTimeString('en-GB', { hour12: false })
    };
    
    if (!window.invoices) window.invoices = [];
    invoices.push(invoice);
    
    showInvoiceModal(invoice);
    
    document.getElementById('invoiceForm').reset();
    document.getElementById('invoiceItems').innerHTML = '';
    
    showNotification('Invoice generated successfully!', 'success');
    displayInvoicesList();
}

// Quick Generate Invoice (bypasses Done requirement)
function quickGenerateInvoice() {
    const customer = document.getElementById('invoiceCustomer').value.trim();
    const address = document.getElementById('invoiceAddress').value.trim();
    const phone = document.getElementById('invoicePhone').value.trim();
    
    if (!customer) {
        showNotification('Please enter customer name', 'error');
        return;
    }
    
    const items = [];
    let grandTotal = 0;
    let hasValidItems = false;
    
    document.querySelectorAll('#invoiceItems .invoice-item').forEach((itemDiv, index) => {
        const medicineSelect = itemDiv.querySelector('.invoice-medicine');
        const quantityInput = itemDiv.querySelector('.invoice-quantity');
        const unitPriceInput = itemDiv.querySelector('.invoice-unit-price');
        
        if (medicineSelect && medicineSelect.value && quantityInput && quantityInput.value && unitPriceInput && unitPriceInput.value) {
            const medicineId = parseInt(medicineSelect.value);
            const medicine = medicines.find(m => m.id === medicineId);
            const quantity = parseInt(quantityInput.value);
            const unitPrice = parseFloat(unitPriceInput.value);
            const itemTotal = quantity * unitPrice;
            
            if (medicine && quantity > 0 && unitPrice > 0) {
                items.push({
                    medicineId: medicineId,
                    medicineName: medicine.name,
                    quantity: quantity,
                    unitPrice: unitPrice,
                    total: itemTotal
                });
                
                grandTotal += itemTotal;
                hasValidItems = true;
            }
        }
    });
    
    if (!hasValidItems) {
        showNotification('Please add at least one complete item to the invoice', 'error');
        return;
    }
    
    const invoice = {
        id: currentInvoiceId++,
        invoiceNumber: `INV-${String(Date.now()).slice(-6)}`,
        customer: customer,
        address: address,
        phone: phone,
        items: items,
        grandTotal: grandTotal,
        date: new Date().toLocaleDateString('en-GB'),
        time: new Date().toLocaleTimeString('en-GB', { hour12: false })
    };
    
    if (!window.invoices) window.invoices = [];
    invoices.push(invoice);
    
    showInvoiceModal(invoice);
    
    document.getElementById('invoiceForm').reset();
    document.getElementById('invoiceItems').innerHTML = '';
    
    showNotification('Quick invoice generated successfully!', 'success');
    displayInvoicesList();
}

// Show Invoice Modal
function showInvoiceModal(invoice) {
    const modal = document.getElementById('invoiceModal');
    const content = document.getElementById('invoiceContent');
    
    if (!modal || !content) {
        showNotification('Invoice modal not found', 'error');
        return;
    }
    
    content.innerHTML = `
        <div class="invoice" style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-bottom: 3px solid #4a6baf; padding-bottom: 1rem;">
                <div>
                    <h2 style="color: #4a6baf; margin: 0; font-size: 2rem;">🐔 Homeland Enterprises</h2>
                    <p style="margin: 0.3rem 0; color: #666;">Poultry Medicine Solutions</p>
                    <p style="margin: 0.3rem 0; color: #666;"><strong>Owner:</strong> ALINASIR</p>
                    <p style="margin: 0.3rem 0; color: #666;">📞 Contact: +92-XXX-XXXXXXX</p>
                    <p style="margin: 0.3rem 0; color: #666;">📍 Mandi Bahauddin, Punjab, Pakistan</p>
                </div>
                <div style="text-align: right;">
                    <h3 style="color: #4a6baf; margin: 0; font-size: 1.5rem;">INVOICE</h3>
                    <p style="margin: 0.3rem 0;"><strong>Invoice #:</strong> ${invoice.invoiceNumber}</p>
                    <p style="margin: 0.3rem 0;"><strong>Date:</strong> ${invoice.date}</p>
                    <p style="margin: 0.3rem 0;"><strong>Time:</strong> ${invoice.time}</p>
                </div>
            </div>
            
            <div style="margin-bottom: 2rem; padding: 1rem; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #4a6baf;">
                <h4 style="color: #4a6baf; margin: 0 0 0.5rem 0;">Bill To:</h4>
                <p style="margin: 0.2rem 0; font-size: 1.1rem;"><strong>Customer:</strong> ${invoice.customer}</p>
                ${invoice.phone ? `<p style="margin: 0.2rem 0;"><strong>Phone:</strong> ${invoice.phone}</p>` : ''}
                ${invoice.address ? `<p style="margin: 0.2rem 0;"><strong>Address:</strong> ${invoice.address}</p>` : ''}
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin: 1rem 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); border-radius: 8px; overflow: hidden;">
                <thead>
                    <tr style="background: #4a6baf; color: white;">
                        <th style="padding: 12px; text-align: left;">#</th>
                        <th style="padding: 12px; text-align: left;">Medicine</th>
                        <th style="padding: 12px; text-align: center;">Qty</th>
                        <th style="padding: 12px; text-align: right;">Unit Price</th>
                        <th style="padding: 12px; text-align: right;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${invoice.items.map((item, index) => `
                        <tr style="background: ${index % 2 === 0 ? '#f9f9f9' : 'white'}; border-bottom: 1px solid #dee2e6;">
                            <td style="padding: 12px; text-align: center;">${index + 1}</td>
                            <td style="padding: 12px;">${item.medicineName}</td>
                            <td style="padding: 12px; text-align: center;">${item.quantity}</td>
                            <td style="padding: 12px; text-align: right;">PKR ${item.unitPrice.toLocaleString()}</td>
                            <td style="padding: 12px; text-align: right; font-weight: bold;">PKR ${item.total.toLocaleString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
                <tfoot>
                    <tr style="background: #f0f4f8; font-weight: bold;">
                        <td colspan="4" style="padding: 15px; text-align: right; border: 2px solid #4a6baf; font-size: 1.2rem; color: #4a6baf;">Grand Total:</td>
                        <td style="padding: 15px; text-align: right; border: 2px solid #4a6baf; font-size: 1.2rem; color: #4a6baf; font-weight: bold;">PKR ${invoice.grandTotal.toLocaleString()}</td>
                    </tr>
                </tfoot>
            </table>
            
            <div style="margin-top: 3rem; display: flex; justify-content: space-between; align-items: end;">
                <div style="text-align: center;">
                    <p style="margin-bottom: 3rem; color: #666;"><strong>Customer Signature</strong></p>
                    <div style="border-top: 2px solid #333; width: 200px;"></div>
                </div>
                <div style="text-align: center;">
                    <p style="margin-bottom: 2rem; color: #666;"><strong>Authorized Signature</strong></p>
                    <div style="border: 2px solid #4a6baf; padding: 1rem; border-radius: 8px; background: #f8f9fa;">
                        <div style="font-weight: bold; color: #4a6baf; font-size: 1.2rem;">ALINASIR</div>
                        <div style="font-size: 0.9rem; color: #666;">Owner & Authorized Signatory</div>
                        <div style="font-style: italic; margin-top: 0.5rem; color: #4a6baf;">🔒 Official Stamp</div>
                    </div>
                </div>
            </div>
            
            <div style="text-align: center; margin-top: 2rem; padding: 1rem; background: linear-gradient(135deg, #f0f4f8 0%, #e8f4f8 100%); border-radius: 8px; border: 1px solid #ddd;">
                <p style="margin: 0; color: #4a6baf; font-weight: bold; font-size: 1.1rem;">Thank you for your business! 🙏</p>
                <p style="margin: 0.5rem 0 0 0; color: #666; font-size: 0.9rem;">For queries and support, contact us at your convenience</p>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Print Invoice
function printInvoice() {
    const content = document.getElementById('invoiceContent').innerHTML;
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Invoice - Homeland Enterprises</title>
            <meta charset="UTF-8">
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    margin: 20px; 
                    color: #333;
                    line-height: 1.4;
                }
                table { 
                    width: 100%; 
                    border-collapse: collapse; 
                    margin: 1rem 0; 
                }
                th, td { 
                    padding: 10px; 
                    text-align: left; 
                    border: 1px solid #ddd; 
                }
                th { 
                    background-color: #4a6baf; 
                    color: white; 
                }
                .text-right { text-align: right; }
                .text-center { text-align: center; }
                h2 { color: #4a6baf; }
                h3 { color: #4a6baf; }
                @media print {
                    body { margin: 10px; }
                }
            </style>
        </head>
        <body>
            ${content}
        </body>
        </html>
    `);
    
    printWindow.document.close();
    setTimeout(() => {
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    }, 500);
}

// Generate Sale Invoice
function generateSaleInvoice(saleId) {
    const sale = sales.find(s => s.id == saleId);
    if (!sale) {
        showNotification('Sale not found', 'error');
        return;
    }
    
    const invoice = {
        id: currentInvoiceId++,
        invoiceNumber: `INV-${String(Date.now()).slice(-6)}`,
        customer: sale.customer_name,
        phone: sale.customer_phone || '',
        address: '',
        items: [{
            medicineId: sale.medicine_id,
            medicineName: sale.medicine_name || 'N/A',
            quantity: parseInt(sale.quantity),
            unitPrice: parseFloat(sale.unit_price),
            total: parseFloat(sale.total_amount)
        }],
        grandTotal: parseFloat(sale.total_amount),
        date: sale.sale_date,
        time: new Date().toLocaleTimeString('en-GB', { hour12: false })
    };
    
    if (!window.invoices) window.invoices = [];
    invoices.push(invoice);
    showInvoiceModal(invoice);
    displayInvoicesList();
}

// Display Invoices List
function displayInvoicesList() {
    const invoicesListDiv = document.getElementById('invoicesList');
    if (!invoicesListDiv) return;
    
    if (!window.invoices || invoices.length === 0) {
        invoicesListDiv.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: #666;">
                <h4>No invoices generated yet</h4>
                <p>Create your first invoice using the form above</p>
            </div>
        `;
        return;
    }
    
    invoicesListDiv.innerHTML = `
        <div style="max-height: 400px; overflow-y: auto;">
            <h4 style="color: #4a6baf; margin-bottom: 1rem;">Generated Invoices (${invoices.length})</h4>
            ${invoices.map(invoice => `
                <div class="card" style="margin-bottom: 1rem; padding: 1rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div style="flex: 1;">
                            <h5 style="margin: 0 0 0.5rem 0; color: #4a6baf;">${invoice.invoiceNumber}</h5>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; font-size: 0.9rem;">
                                <p style="margin: 0;"><strong>Customer:</strong> ${invoice.customer}</p>
                                <p style="margin: 0;"><strong>Date:</strong> ${invoice.date}</p>
                                <p style="margin: 0;"><strong>Items:</strong> ${invoice.items.length}</p>
                                <p style="margin: 0; color: #4a6baf; font-weight: bold;"><strong>Total:</strong> PKR ${invoice.grandTotal.toLocaleString()}</p>
                            </div>
                        </div>
                        <div style="margin-left: 1rem; display: flex; flex-direction: column; gap: 0.5rem;">
                            <button class="btn" onclick="showInvoiceModal(invoices.find(inv => inv.id === ${invoice.id}))" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                                👁️ View
                            </button>
                            <button class="btn btn-success" onclick="showInvoiceModal(invoices.find(inv => inv.id === ${invoice.id})); setTimeout(() => printInvoice(), 500);" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                                🖨️ Print
                            </button>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// Close Modal
function closeModal() {
    const modal = document.getElementById('invoiceModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Reports System
function generateReport() {
    const reportType = document.getElementById('reportType').value;
    const startDate = document.getElementById('reportStartDate').value;
    const endDate = document.getElementById('reportEndDate').value;
    const resultsDiv = document.getElementById('reportResults');
    
    let reportData = '';
    
    switch(reportType) {
        case 'sales':
            reportData = generateSalesReport(startDate, endDate);
            break;
        case 'inventory':
            reportData = generateInventoryReport();
            break;
        case 'profit':
            reportData = generateProfitReport(startDate, endDate);
            break;
        case 'expiry':
            reportData = generateExpiryReport();
            break;
        case 'lowstock':
            reportData = generateLowStockReport();
            break;
        default:
            reportData = '<p>Please select a report type</p>';
    }
    
    resultsDiv.innerHTML = reportData;
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) exportBtn.style.display = 'inline-flex';
    showNotification(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} report generated successfully!`, 'success');
}

function generateSalesReport(startDate, endDate) {
    let filteredSales = sales;
    
    if (startDate && endDate) {
        filteredSales = sales.filter(sale => 
            sale.sale_date >= startDate && sale.sale_date <= endDate
        );
    }
    
    const totalRevenue = filteredSales.reduce((sum, sale) => sum + parseFloat(sale.total_amount), 0);
    const totalItems = filteredSales.reduce((sum, sale) => sum + parseInt(sale.quantity), 0);
    
    return `
        <div class="card">
            <h4>Sales Report ${startDate && endDate ? `(${startDate} to ${endDate})` : '(All Time)'}</h4>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 1rem 0;">
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">${filteredSales.length}</div>
                    <div>Total Sales</div>
                </div>
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">PKR ${totalRevenue.toLocaleString()}</div>
                    <div>Total Revenue</div>
                </div>
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">${totalItems}</div>
                    <div>Items Sold</div>
                </div>
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">PKR ${filteredSales.length > 0 ? Math.round(totalRevenue / filteredSales.length).toLocaleString() : 0}</div>
                    <div>Average Sale</div>
                </div>
            </div>
            <table style="width: 100%; border-collapse: collapse; margin-top: 2rem;">
                <thead>
                    <tr style="background: #4a6baf; color: white;">
                        <th style="padding: 10px;">Date</th>
                        <th style="padding: 10px;">Customer</th>
                        <th style="padding: 10px;">Medicine</th>
                        <th style="padding: 10px;">Quantity</th>
                        <th style="padding: 10px;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${filteredSales.map(sale => `
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 10px;">${sale.sale_date}</td>
                            <td style="padding: 10px;">${sale.customer_name}</td>
                            <td style="padding: 10px;">${sale.medicine_name || 'N/A'}</td>
                            <td style="padding: 10px;">${sale.quantity}</td>
                            <td style="padding: 10px;">PKR ${parseFloat(sale.total_amount).toLocaleString()}</td>
                        </tr>
                    `).join('')}
                    ${filteredSales.length === 0 ? '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #666;">No sales found for the selected period</td></tr>' : ''}
                </tbody>
            </table>
        </div>
    `;
}

// Continuation of generateInventoryReport function
function generateInventoryReport() {
    const totalValue = medicines.reduce((sum, med) => sum + (parseFloat(med.quantity) * parseFloat(med.unit_price)), 0);
    const lowStockItems = medicines.filter(med => parseInt(med.quantity) < 10);
    
    return `
        <div class="card">
            <h4>Inventory Report</h4>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 1rem 0;">
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">${medicines.length}</div>
                    <div>Total Medicines</div>
                </div>
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">PKR ${totalValue.toLocaleString()}</div>
                    <div>Total Value</div>
                </div>
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">${lowStockItems.length}</div>
                    <div>Low Stock Items</div>
                </div>
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">${medicines.reduce((sum, med) => sum + parseInt(med.quantity), 0)}</div>
                    <div>Total Quantity</div>
                </div>
            </div>
            <table style="width: 100%; border-collapse: collapse; margin-top: 2rem;">
                <thead>
                    <tr style="background: #4a6baf; color: white;">
                        <th style="padding: 10px;">Medicine</th>
                        <th style="padding: 10px;">Category</th>
                        <th style="padding: 10px;">Stock</th>
                        <th style="padding: 10px;">Unit Price</th>
                        <th style="padding: 10px;">Total Value</th>
                        <th style="padding: 10px;">Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${medicines.map(medicine => {
                        const stockStatus = parseInt(medicine.quantity) < 10 ? 'Low Stock' : 
                                          parseInt(medicine.quantity) < 50 ? 'Medium' : 'Good';
                        const statusColor = parseInt(medicine.quantity) < 10 ? '#e74c3c' : 
                                          parseInt(medicine.quantity) < 50 ? '#f39c12' : '#27ae60';
                        const totalValue = parseFloat(medicine.quantity) * parseFloat(medicine.unit_price);
                        
                        return `
                            <tr style="border-bottom: 1px solid #ddd;">
                                <td style="padding: 10px;">${medicine.name}</td>
                                <td style="padding: 10px;">${medicine.category}</td>
                                <td style="padding: 10px; color: ${statusColor}; font-weight: bold;">${medicine.quantity}</td>
                                <td style="padding: 10px;">PKR ${parseFloat(medicine.unit_price).toLocaleString()}</td>
                                <td style="padding: 10px;">PKR ${totalValue.toLocaleString()}</td>
                                <td style="padding: 10px; color: ${statusColor}; font-weight: bold;">${stockStatus}</td>
                            </tr>
                        `;
                    }).join('')}
                    ${medicines.length === 0 ? '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: #666;">No medicines in inventory</td></tr>' : ''}
                </tbody>
            </table>
        </div>
    `;
}

function generateProfitReport(startDate, endDate) {
    let filteredSales = sales;
    let filteredPurchases = purchases;
    
    if (startDate && endDate) {
        filteredSales = sales.filter(sale => 
            sale.sale_date >= startDate && sale.sale_date <= endDate
        );
        filteredPurchases = purchases.filter(purchase => 
            purchase.purchase_date >= startDate && purchase.purchase_date <= endDate
        );
    }
    
    const totalRevenue = filteredSales.reduce((sum, sale) => sum + parseFloat(sale.total_amount), 0);
    const totalCost = filteredPurchases.reduce((sum, purchase) => sum + parseFloat(purchase.total_amount), 0);
    const grossProfit = totalRevenue - totalCost;
    const profitMargin = totalRevenue > 0 ? ((grossProfit / totalRevenue) * 100).toFixed(2) : 0;
    
    return `
        <div class="card">
            <h4>Profit/Loss Report ${startDate && endDate ? `(${startDate} to ${endDate})` : '(All Time)'}</h4>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 1rem 0;">
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #27ae60;">PKR ${totalRevenue.toLocaleString()}</div>
                    <div>Total Revenue</div>
                </div>
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">PKR ${totalCost.toLocaleString()}</div>
                    <div>Total Cost</div>
                </div>
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: ${grossProfit >= 0 ? '#27ae60' : '#e74c3c'};">PKR ${grossProfit.toLocaleString()}</div>
                    <div>Gross ${grossProfit >= 0 ? 'Profit' : 'Loss'}</div>
                </div>
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: ${grossProfit >= 0 ? '#27ae60' : '#e74c3c'};">${profitMargin}%</div>
                    <div>Profit Margin</div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-top: 2rem;">
                <div>
                    <h5 style="color: #4a6baf;">Top Selling Medicines</h5>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #4a6baf; color: white;">
                                <th style="padding: 8px;">Medicine</th>
                                <th style="padding: 8px;">Qty Sold</th>
                                <th style="padding: 8px;">Revenue</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${getMedicinesSalesData(filteredSales).slice(0, 5).map(item => `
                                <tr style="border-bottom: 1px solid #ddd;">
                                    <td style="padding: 8px;">${item.name}</td>
                                    <td style="padding: 8px;">${item.quantity}</td>
                                    <td style="padding: 8px;">PKR ${item.revenue.toLocaleString()}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                
                <div>
                    <h5 style="color: #4a6baf;">Monthly Breakdown</h5>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #4a6baf; color: white;">
                                <th style="padding: 8px;">Month</th>
                                <th style="padding: 8px;">Sales</th>
                                <th style="padding: 8px;">Purchases</th>
                                <th style="padding: 8px;">Profit</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${getMonthlyBreakdown(filteredSales, filteredPurchases).map(month => `
                                <tr style="border-bottom: 1px solid #ddd;">
                                    <td style="padding: 8px;">${month.month}</td>
                                    <td style="padding: 8px;">PKR ${month.sales.toLocaleString()}</td>
                                    <td style="padding: 8px;">PKR ${month.purchases.toLocaleString()}</td>
                                    <td style="padding: 8px; color: ${month.profit >= 0 ? '#27ae60' : '#e74c3c'};">PKR ${month.profit.toLocaleString()}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

function generateExpiryReport() {
    const today = new Date();
    const expiredMedicines = [];
    const expiringSoon = [];
    
    medicines.forEach(medicine => {
        const expiryDate = new Date(medicine.expiry_date);
        const daysDiff = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysDiff <= 0) {
            expiredMedicines.push({...medicine, daysPast: Math.abs(daysDiff)});
        } else if (daysDiff <= 30) {
            expiringSoon.push({...medicine, daysLeft: daysDiff});
        }
    });
    
    const expiredValue = expiredMedicines.reduce((sum, med) => 
        sum + (parseFloat(med.quantity) * parseFloat(med.unit_price)), 0);
    
    return `
        <div class="card">
            <h4>Medicine Expiry Report</h4>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 1rem 0;">
                <div style="background: #fff5f5; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #e74c3c;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">${expiredMedicines.length}</div>
                    <div>Expired Medicines</div>
                </div>
                <div style="background: #fffbf0; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #f39c12;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #f39c12;">${expiringSoon.length}</div>
                    <div>Expiring Soon (30 days)</div>
                </div>
                <div style="background: #fff5f5; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #e74c3c;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">PKR ${expiredValue.toLocaleString()}</div>
                    <div>Expired Stock Value</div>
                </div>
                <div style="background: #f0f8ff; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #4a6baf;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">${medicines.length - expiredMedicines.length - expiringSoon.length}</div>
                    <div>Valid Medicines</div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-top: 2rem;">
                <div>
                    <h5 style="color: #e74c3c;">⚠️ Expired Medicines</h5>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #e74c3c; color: white;">
                                <th style="padding: 8px;">Medicine</th>
                                <th style="padding: 8px;">Expiry Date</th>
                                <th style="padding: 8px;">Days Past</th>
                                <th style="padding: 8px;">Stock</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${expiredMedicines.length > 0 ? expiredMedicines.map(medicine => `
                                <tr style="border-bottom: 1px solid #ddd; background: #fff5f5;">
                                    <td style="padding: 8px;">${medicine.name}</td>
                                    <td style="padding: 8px;">${medicine.expiry_date}</td>
                                    <td style="padding: 8px; color: #e74c3c; font-weight: bold;">${medicine.daysPast} days</td>
                                    <td style="padding: 8px;">${medicine.quantity}</td>
                                </tr>
                            `).join('') : '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: #666;">No expired medicines</td></tr>'}
                        </tbody>
                    </table>
                </div>
                
                <div>
                    <h5 style="color: #f39c12;">⏰ Expiring Soon (Next 30 Days)</h5>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #f39c12; color: white;">
                                <th style="padding: 8px;">Medicine</th>
                                <th style="padding: 8px;">Expiry Date</th>
                                <th style="padding: 8px;">Days Left</th>
                                <th style="padding: 8px;">Stock</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${expiringSoon.length > 0 ? expiringSoon.map(medicine => `
                                <tr style="border-bottom: 1px solid #ddd; background: #fffbf0;">
                                    <td style="padding: 8px;">${medicine.name}</td>
                                    <td style="padding: 8px;">${medicine.expiry_date}</td>
                                    <td style="padding: 8px; color: #f39c12; font-weight: bold;">${medicine.daysLeft} days</td>
                                    <td style="padding: 8px;">${medicine.quantity}</td>
                                </tr>
                            `).join('') : '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: #666;">No medicines expiring soon</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

function generateLowStockReport() {
    const lowStockThreshold = 10;
    const criticalStockThreshold = 5;
    
    const lowStockItems = medicines.filter(med => parseInt(med.quantity) < lowStockThreshold);
    const criticalStockItems = medicines.filter(med => parseInt(med.quantity) < criticalStockThreshold);
    const outOfStockItems = medicines.filter(med => parseInt(med.quantity) === 0);
    
    const totalLowStockValue = lowStockItems.reduce((sum, med) => 
        sum + (parseFloat(med.quantity) * parseFloat(med.unit_price)), 0);
    
    return `
        <div class="card">
            <h4>Low Stock Alert Report</h4>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 1rem 0;">
                <div style="background: #fff0f0; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #e74c3c;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">${outOfStockItems.length}</div>
                    <div>Out of Stock</div>
                </div>
                <div style="background: #fff5f5; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #dc3545;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #dc3545;">${criticalStockItems.length}</div>
                    <div>Critical Stock (&lt;5)</div>
                </div>
                <div style="background: #fffbf0; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #f39c12;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #f39c12;">${lowStockItems.length}</div>
                    <div>Low Stock (&lt;10)</div>
                </div>
                <div style="background: #f0f8ff; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #4a6baf;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">PKR ${totalLowStockValue.toLocaleString()}</div>
                    <div>Low Stock Value</div>
                </div>
            </div>
            
            <div style="margin-top: 2rem;">
                <h5 style="color: #e74c3c;">📊 Stock Status Overview</h5>
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #4a6baf; color: white;">
                            <th style="padding: 10px;">Medicine</th>
                            <th style="padding: 10px;">Category</th>
                            <th style="padding: 10px;">Current Stock</th>
                            <th style="padding: 10px;">Unit Price</th>
                            <th style="padding: 10px;">Total Value</th>
                            <th style="padding: 10px;">Status</th>
                            <th style="padding: 10px;">Action Required</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${lowStockItems.map(medicine => {
                            const stock = parseInt(medicine.quantity);
                            let status, statusColor, action;
                            
                            if (stock === 0) {
                                status = 'OUT OF STOCK';
                                statusColor = '#e74c3c';
                                action = 'URGENT: Reorder immediately';
                            } else if (stock < criticalStockThreshold) {
                                status = 'CRITICAL';
                                statusColor = '#dc3545';
                                action = 'HIGH PRIORITY: Reorder ASAP';
                            } else {
                                status = 'LOW STOCK';
                                statusColor = '#f39c12';
                                action = 'Schedule reorder soon';
                            }
                            
                            const totalValue = parseFloat(medicine.quantity) * parseFloat(medicine.unit_price);
                            
                            return `
                                <tr style="border-bottom: 1px solid #ddd; background: ${stock === 0 ? '#fff0f0' : stock < 5 ? '#fff5f5' : '#fffbf0'};">
                                    <td style="padding: 10px; font-weight: bold;">${medicine.name}</td>
                                    <td style="padding: 10px;">${medicine.category}</td>
                                    <td style="padding: 10px; color: ${statusColor}; font-weight: bold; font-size: 1.1rem;">${medicine.quantity}</td>
                                    <td style="padding: 10px;">PKR ${parseFloat(medicine.unit_price).toLocaleString()}</td>
                                    <td style="padding: 10px;">PKR ${totalValue.toLocaleString()}</td>
                                    <td style="padding: 10px; color: ${statusColor}; font-weight: bold;">${status}</td>
                                    <td style="padding: 10px; color: ${statusColor}; font-style: italic;">${action}</td>
                                </tr>
                            `;
                        }).join('')}
                        ${lowStockItems.length === 0 ? '<tr><td colspan="7" style="text-align: center; padding: 2rem; color: #27ae60; font-weight: bold;">✅ All medicines are adequately stocked!</td></tr>' : ''}
                    </tbody>
                </table>
            </div>
            
            ${lowStockItems.length > 0 ? `
                <div style="margin-top: 2rem; padding: 1rem; background: #fff3cd; border: 1px solid #f39c12; border-radius: 8px;">
                    <h5 style="color: #856404; margin: 0 0 0.5rem 0;">📋 Reorder Recommendations</h5>
                    <ul style="margin: 0; padding-left: 1.5rem; color: #856404;">
                        ${outOfStockItems.length > 0 ? `<li><strong>URGENT:</strong> ${outOfStockItems.map(m => m.name).join(', ')} - Completely out of stock</li>` : ''}
                        ${criticalStockItems.filter(m => m.quantity > 0).length > 0 ? `<li><strong>HIGH PRIORITY:</strong> ${criticalStockItems.filter(m => m.quantity > 0).map(m => m.name).join(', ')} - Critical stock levels</li>` : ''}
                        <li><strong>SUGGESTED:</strong> Consider setting up automatic reorder points for frequently sold items</li>
                        <li><strong>TIP:</strong> Maintain at least 30-day stock for fast-moving medicines</li>
                    </ul>
                </div>
            ` : ''}
        </div>
    `;
}

// Helper functions for reports
function getMedicinesSalesData(salesData) {
    const medicinesSales = {};
    
    salesData.forEach(sale => {
        const medicineId = sale.medicine_id;
        const medicineName = sale.medicine_name || 'Unknown';
        
        if (!medicinesSales[medicineId]) {
            medicinesSales[medicineId] = {
                id: medicineId,
                name: medicineName,
                quantity: 0,
                revenue: 0
            };
        }
        
        medicinesSales[medicineId].quantity += parseInt(sale.quantity);
        medicinesSales[medicineId].revenue += parseFloat(sale.total_amount);
    });
    
    return Object.values(medicinesSales).sort((a, b) => b.revenue - a.revenue);
}

function getMonthlyBreakdown(salesData, purchasesData) {
    const months = {};
    
    // Process sales
    salesData.forEach(sale => {
        const month = sale.sale_date.substring(0, 7); // YYYY-MM format
        if (!months[month]) {
            months[month] = { month: month, sales: 0, purchases: 0, profit: 0 };
        }
        months[month].sales += parseFloat(sale.total_amount);
    });
    
    // Process purchases
    purchasesData.forEach(purchase => {
        const month = purchase.purchase_date.substring(0, 7); // YYYY-MM format
        if (!months[month]) {
            months[month] = { month: month, sales: 0, purchases: 0, profit: 0 };
        }
        months[month].purchases += parseFloat(purchase.total_amount);
    });
    
    // Calculate profit for each month
    Object.keys(months).forEach(month => {
        months[month].profit = months[month].sales - months[month].purchases;
    });
    
    return Object.values(months).sort((a, b) => b.month.localeCompare(a.month));
}

// Export Report Function
function exportReport() {
    const reportResults = document.getElementById('reportResults');
    if (!reportResults || !reportResults.innerHTML.trim()) {
        showNotification('No report to export. Please generate a report first.', 'error');
        return;
    }
    
    const reportContent = reportResults.innerHTML;
    const reportType = document.getElementById('reportType').value;
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    
    // Create a blob with the HTML content
    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report - Homeland Enterprises</title>
            <meta charset="UTF-8">
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    margin: 20px; 
                    color: #333;
                    line-height: 1.6;
                }
                .card {
                    background: white;
                    border-radius: 8px;
                    padding: 1.5rem;
                    margin: 1rem 0;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                table { 
                    width: 100%; 
                    border-collapse: collapse; 
                    margin: 1rem 0; 
                }
                th, td { 
                    padding: 10px; 
                    text-align: left; 
                    border: 1px solid #ddd; 
                }
                th { 
                    background-color: #4a6baf; 
                    color: white; 
                }
                h4 { color: #4a6baf; }
                h5 { color: #4a6baf; }
                .text-right { text-align: right; }
                .text-center { text-align: center; }
                @media print {
                    body { margin: 10px; }
                    .card { box-shadow: none; border: 1px solid #ddd; }
                }
            </style>
        </head>
        <body>
            <div style="text-align: center; margin-bottom: 2rem; border-bottom: 2px solid #4a6baf; padding-bottom: 1rem;">
                <h1 style="color: #4a6baf; margin: 0;">🐔 Homeland Enterprises</h1>
                <p style="margin: 0.5rem 0; color: #666;">Poultry Medicine Solutions</p>
                <p style="margin: 0; color: #666;">Generated on: ${new Date().toLocaleDateString('en-GB')} ${new Date().toLocaleTimeString('en-GB')}</p>
            </div>
            ${reportContent}
        </body>
        </html>
    `;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Homeland_${reportType}_Report_${timestamp}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('Report exported successfully!', 'success');
}

// Search and Filter Functions
function searchInventory() {
    const searchTerm = document.getElementById('inventorySearch')?.value.toLowerCase() || '';
    const tbody = document.querySelector('#inventoryTable tbody');
    
    if (!tbody) return;
    
    const rows = tbody.querySelectorAll('tr');
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function filterInventoryByCategory() {
    const category = document.getElementById('categoryFilter')?.value || '';
    const tbody = document.querySelector('#inventoryTable tbody');
    
    if (!tbody) return;
    
    const rows = tbody.querySelectorAll('tr');
    rows.forEach((row, index) => {
        if (category === '' || medicines[index]?.category === category) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Backup and Restore Functions
function backupData() {
    const data = {
        medicines: medicines,
        sales: sales,
        purchases: purchases,
        invoices: invoices || [],
        timestamp: new Date().toISOString(),
        version: '1.0'
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `homeland_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('Data backup created successfully!', 'success');
}

function generateExpiryReport() {
    const today = new Date();
    const expiredMedicines = [];
    const expiringSoon = [];
    
    medicines.forEach(medicine => {
        const expiryDate = new Date(medicine.expiry_date);
        const daysDiff = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysDiff <= 0) {
            expiredMedicines.push({...medicine, daysPast: Math.abs(daysDiff)});
        } else if (daysDiff <= 30) {
            expiringSoon.push({...medicine, daysLeft: daysDiff});
        }
    });
    
    const expiredValue = expiredMedicines.reduce((sum, med) => 
        sum + (parseFloat(med.quantity) * parseFloat(med.unit_price)), 0);
    
    return `
        <div class="card">
            <h4>Medicine Expiry Report</h4>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 1rem 0;">
                <div style="background: #fff5f5; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #e74c3c;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">${expiredMedicines.length}</div>
                    <div>Expired Medicines</div>
                </div>
                <div style="background: #fffbf0; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #f39c12;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #f39c12;">${expiringSoon.length}</div>
                    <div>Expiring Soon (30 days)</div>
                </div>
                <div style="background: #fff5f5; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #e74c3c;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">PKR ${expiredValue.toLocaleString()}</div>
                    <div>Expired Stock Value</div>
                </div>
                <div style="background: #f0f8ff; padding: 1rem; border-radius: 8px; text-align: center; border: 2px solid #4a6baf;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">${medicines.length}</div>
                    <div>Total Medicines</div>
                </div>
            </div>

            <h5 style="margin-top: 2rem; color: #e74c3c;">Expired Medicines</h5>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 2rem;">
                <thead>
                    <tr style="background: #e74c3c; color: white;">
                        <th style="padding: 8px;">Medicine</th>
                        <th style="padding: 8px;">Expiry Date</th>
                        <th style="padding: 8px;">Days Past</th>
                        <th style="padding: 8px;">Stock</th>
                        <th style="padding: 8px;">Value</th>
                    </tr>
                </thead>
                <tbody>
                    ${expiredMedicines.map(med => `
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px;">${med.name}</td>
                            <td style="padding: 8px;">${med.expiry_date}</td>
                            <td style="padding: 8px; color: #e74c3c;">${med.daysPast} days ago</td>
                            <td style="padding: 8px;">${med.quantity}</td>
                            <td style="padding: 8px;">PKR ${(med.quantity * med.unit_price).toLocaleString()}</td>
                        </tr>
                    `).join('') || `<tr><td colspan="5" style="text-align:center; padding:1rem; color:#666;">No expired medicines</td></tr>`}
                </tbody>
            </table>

            <h5 style="margin-top: 2rem; color: #f39c12;">Expiring Soon (within 30 days)</h5>
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f39c12; color: white;">
                        <th style="padding: 8px;">Medicine</th>
                        <th style="padding: 8px;">Expiry Date</th>
                        <th style="padding: 8px;">Days Left</th>
                        <th style="padding: 8px;">Stock</th>
                        <th style="padding: 8px;">Value</th>
                    </tr>
                </thead>
                <tbody>
                    ${expiringSoon.map(med => `
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px;">${med.name}</td>
                            <td style="padding: 8px;">${med.expiry_date}</td>
                            <td style="padding: 8px; color: #f39c12;">${med.daysLeft} days</td>
                            <td style="padding: 8px;">${med.quantity}</td>
                            <td style="padding: 8px;">PKR ${(med.quantity * med.unit_price).toLocaleString()}</td>
                        </tr>
                    `).join('') || `<tr><td colspan="5" style="text-align:center; padding:1rem; color:#666;">No medicines expiring soon</td></tr>`}
                </tbody>
            </table>
        </div>
    `;
}
function generateInventoryReport() {
    return `
        <div class="card">
            <h4>Current Inventory Report</h4>
            <table id="inventoryTable" style="width: 100%; border-collapse: collapse; margin-top: 1rem;">
                <thead>
                    <tr style="background: #4a6baf; color: white;">
                        <th style="padding: 10px;">Medicine</th>
                        <th style="padding: 10px;">Category</th>
                        <th style="padding: 10px;">Current Stock</th>
                        <th style="padding: 10px;">Unit Price</th>
                        <th style="padding: 10px;">Total Value</th>
                        <th style="padding: 10px;">Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${medicines.map(medicine => {
                        const stockStatus = parseInt(medicine.quantity) === 0 ? 'OUT OF STOCK' : parseInt(medicine.quantity) < 50 ? 'LOW STOCK' : 'IN STOCK';
                        const statusColor = parseInt(medicine.quantity) === 0 ? '#e74c3c' : parseInt(medicine.quantity) < 50 ? '#f39c12' : '#27ae60';
                        const totalValue = parseFloat(medicine.quantity) * parseFloat(medicine.unit_price); 
                        return `
                            <tr style="border-bottom: 1px solid #ddd;">
                                <td style="padding: 10px; font-weight: bold;">${medicine.name}</td>
                                <td style="padding: 10px;">${medicine.category}</td>
                                <td style="padding: 10px; color: ${statusColor}; font-weight: bold;">${medicine.quantity}</td>
                                <td style="padding: 10px;">PKR ${parseFloat(medicine.unit_price).toLocaleString()}</td>
                                <td style="padding: 10px;">PKR ${totalValue.toLocaleString()}</td>
                                <td style="padding: 10px; color: ${statusColor}; font-weight: bold;">${stockStatus}</td>
                            </tr>
                        `;
                    }).join('')}
                    ${medicines.length === 0 ? '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: #666;">No medicines in inventory</td></tr>' : ''}
                </tbody>    
            </table>
        </div>
    `;
}
function generateProfitLossReport(startDate, endDate) {
    let filteredSales = sales;
    let filteredPurchases = purchases;
    if (startDate) {
        filteredSales = filteredSales.filter(sale => new Date(sale.sale_date) >= new Date(startDate));
        filteredPurchases = filteredPurchases.filter(purchase => new Date(purchase.purchase_date) >= new Date(startDate));
    }
    if (endDate) {
        filteredSales = filteredSales.filter(sale => new Date(sale.sale_date) <= new Date(endDate));
        filteredPurchases = filteredPurchases.filter(purchase => new Date(purchase.purchase_date) <= new Date(endDate));
    }
    const totalRevenue = filteredSales.reduce((sum, sale) => sum + parseFloat(sale.total_amount), 0);
    const totalCost = filteredPurchases.reduce((sum, purchase) => sum + parseFloat(purchase.total_amount), 0);
    const grossProfit = totalRevenue - totalCost;
    const profitMargin = totalRevenue === 0 ? 0 : ((grossProfit / totalRevenue) * 100).toFixed(2);
    return `
        <div class="card">
            <h4>Profit & Loss Report</h4>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 1rem 0;">
                <div style="background: #f0f8ff; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">PKR ${totalRevenue.toLocaleString()}</div>
                    <div>Total Revenue</div>
                </div>
                <div style="background: #fff5f5; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">PKR ${totalCost.toLocaleString()}</div>
                    <div>Total Cost</div>
                </div>
                <div style="background: #f0fff0; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: ${grossProfit >= 0 ? '#27ae60' : '#e74c3c'};">PKR ${grossProfit.toLocaleString()}</div>
                    <div>Gross Profit</div>
                </div>
                <div style="background: #f0f8ff; padding: 1rem; border-radius: 8px; text-align: center;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #4a6baf;">${profitMargin}%</div>
                    <div>Profit Margin</div>
                </div>
            </div>  
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-top: 2rem;">
                <div>
                    <h5 style="color: #4a6baf;">Top 5 Selling Medicines</h5>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #4a6baf; color: white;">
                                <th style="padding: 8px;">Medicine</th>
                                <th style="padding: 8px;">Quantity Sold</th>
                                <th style="padding: 8px;">Revenue</th>
                            </tr>
                        </thead>
                        <tbody> 
                            ${getMedicinesSalesData(filteredSales).slice(0, 5).map(med => `
                                <tr style="border-bottom: 1px solid #ddd;">
                                    <td style="padding: 8px;">${med.name}</td>
                                    <td style="padding: 8px;">${med.quantity}</td>
                                    <td style="padding: 8px;">PKR ${med.revenue.toLocaleString()}</td>
                                </tr>
                            `).join('') || `<tr><td colspan="3" style="text-align:center; padding:1rem; color:#666;">No sales data available</td></tr>`}
                        </tbody>
                    </table>    
                </div>
                <div>
                    <h5 style="color: #4a6baf;">Monthly Profit & Loss Breakdown</h5>    
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #4a6baf; color: white;">
                                <th style="padding: 8px;">Month</th>
                                <th style="padding: 8px;">Sales</th>
                                <th style="padding: 8px;">Purchases</th>
                                <th style="padding: 8px;">Profit</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${getMonthlyBreakdown(filteredSales, filteredPurchases).map(month => `
                                <tr style="border-bottom: 1px solid #ddd;">
                                    <td style="padding: 8px;">${month.month}</td>
                                    <td style="padding: 8px;">PKR ${month.sales.toLocaleString()}</td>
                                    <td style="padding: 8px;">PKR ${month.purchases.toLocaleString()}</td>
                                    <td style="padding: 8px; color: ${month.profit >= 0 ? '#27ae60' : '#e74c3c'};">PKR ${month.profit.toLocaleString()}</td>
                                </tr>
                            `).join('') || `<tr><td colspan="4" style="text-align:center; padding:1rem; color:#666;">No monthly data available</td></tr>`}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}