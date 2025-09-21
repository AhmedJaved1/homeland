<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';
include_once '../models/Medicine.php';
include_once '../models/Sale.php';
include_once '../models/Purchase.php';

$database = new Database();
$db = $database->getConnection();

$medicine = new Medicine($db);
$sale = new Sale($db);
$purchase = new Purchase($db);

$request_method = $_SERVER["REQUEST_METHOD"];

if($request_method == 'GET') {
    try {
        // Get basic counts
        $medicines_stmt = $medicine->read();
        $total_medicines = $medicines_stmt->rowCount();
        
        $sales_stmt = $sale->read();
        $total_sales_count = $sales_stmt->rowCount();
        
        $purchases_stmt = $purchase->read();
        $total_purchases_count = $purchases_stmt->rowCount();
        
        // Get low stock items
        $low_stock_stmt = $medicine->getLowStock();
        $low_stock_count = $low_stock_stmt->rowCount();
        
        // Get expiring medicines
        $expiring_stmt = $medicine->getExpiring();
        $expiring_count = $expiring_stmt->rowCount();
        
        // Get total sales amount
        $total_sales_amount = $sale->getTotalSales();
        
        // Get total purchases amount
        $total_purchases_amount = $purchase->getTotalPurchases();
        
        // Calculate profit
        $gross_profit = $total_sales_amount - $total_purchases_amount;
        
        // Get inventory value
        $inventory_query = "SELECT SUM(quantity * unit_price) as inventory_value FROM medicines";
        $inventory_stmt = $db->prepare($inventory_query);
        $inventory_stmt->execute();
        $inventory_result = $inventory_stmt->fetch(PDO::FETCH_ASSOC);
        $inventory_value = $inventory_result['inventory_value'] ? $inventory_result['inventory_value'] : 0;
        
        // Prepare statistics array
        $stats = array(
            "total_medicines" => $total_medicines,
            "total_sales_count" => $total_sales_count,
            "total_purchases_count" => $total_purchases_count,
            "total_sales_amount" => $total_sales_amount,
            "total_purchases_amount" => $total_purchases_amount,
            "gross_profit" => $gross_profit,
            "inventory_value" => $inventory_value,
            "low_stock_count" => $low_stock_count,
            "expiring_count" => $expiring_count,
            "profit_margin" => $total_sales_amount > 0 ? round(($gross_profit / $total_sales_amount) * 100, 2) : 0
        );
        
        http_response_code(200);
        echo json_encode($stats);
        
    } catch(Exception $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Error retrieving statistics: " . $e->getMessage()));
    }
    
} else {
    http_response_code(405);
    echo json_encode(array("message" => "Method not allowed"));
}
?>