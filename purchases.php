<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, DELETE");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';
include_once '../models/Purchase.php';

$database = new Database();
$db = $database->getConnection();
$purchase = new Purchase($db);

$request_method = $_SERVER["REQUEST_METHOD"];

switch($request_method) {
    case 'GET':
        // Get all purchases or by date range
        if(!empty($_GET["start_date"]) && !empty($_GET["end_date"])) {
            $stmt = $purchase->readByDateRange($_GET["start_date"], $_GET["end_date"]);
        } else {
            $stmt = $purchase->read();
        }
        
        $num = $stmt->rowCount();
        
        if($num > 0) {
            $purchases_arr = array();
            $purchases_arr["records"] = array();
            
            while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                extract($row);
                $purchase_item = array(
                    "id" => $id,
                    "supplier_name" => $supplier_name,
                    "medicine_id" => $medicine_id,
                    "medicine_name" => $medicine_name,
                    "quantity" => $quantity,
                    "unit_price" => $unit_price,
                    "total_amount" => $total_amount,
                    "purchase_date" => $purchase_date
                );
                array_push($purchases_arr["records"], $purchase_item);
            }
            
            http_response_code(200);
            echo json_encode($purchases_arr);
        } else {
            http_response_code(404);
            echo json_encode(array("message" => "No purchases found"));
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->supplier_name) && !empty($data->medicine_id) && 
           !empty($data->quantity) && !empty($data->unit_price) && 
           !empty($data->purchase_date)) {
            
            $purchase->supplier_name = $data->supplier_name;
            $purchase->medicine_id = $data->medicine_id;
            $purchase->quantity = $data->quantity;
            $purchase->unit_price = $data->unit_price;
            $purchase->purchase_date = $data->purchase_date;
            
            if($purchase->create()) {
                http_response_code(201);
                echo json_encode(array("message" => "Purchase was recorded successfully"));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to record purchase"));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Unable to record purchase. Data is incomplete"));
        }
        break;
        
    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->id)) {
            $purchase->id = $data->id;
            
            if($purchase->delete()) {
                http_response_code(200);
                echo json_encode(array("message" => "Purchase was deleted successfully"));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to delete purchase. Check if stock is sufficient."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Unable to delete purchase. Data is incomplete"));
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(array("message" => "Method not allowed"));
        break;
}
?>