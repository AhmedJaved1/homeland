<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, DELETE");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';
include_once '../models/Sale.php';

$database = new Database();
$db = $database->getConnection();
$sale = new Sale($db);

$request_method = $_SERVER["REQUEST_METHOD"];

switch($request_method) {
    case 'GET':
        // Get all sales or by date range
        if(!empty($_GET["start_date"]) && !empty($_GET["end_date"])) {
            $stmt = $sale->readByDateRange($_GET["start_date"], $_GET["end_date"]);
        } else {
            $stmt = $sale->read();
        }
        
        $num = $stmt->rowCount();
        
        if($num > 0) {
            $sales_arr = array();
            $sales_arr["records"] = array();
            
            while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                extract($row);
                $sale_item = array(
                    "id" => $id,
                    "customer_name" => $customer_name,
                    "customer_phone" => $customer_phone,
                    "medicine_id" => $medicine_id,
                    "medicine_name" => $medicine_name,
                    "quantity" => $quantity,
                    "unit_price" => $unit_price,
                    "total_amount" => $total_amount,
                    "sale_date" => $sale_date
                );
                array_push($sales_arr["records"], $sale_item);
            }
            
            http_response_code(200);
            echo json_encode($sales_arr);
        } else {
            http_response_code(404);
            echo json_encode(array("message" => "No sales found"));
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->customer_name) && !empty($data->medicine_id) && 
           !empty($data->quantity) && !empty($data->unit_price) && 
           !empty($data->sale_date)) {
            
            $sale->customer_name = $data->customer_name;
            $sale->customer_phone = isset($data->customer_phone) ? $data->customer_phone : '';
            $sale->medicine_id = $data->medicine_id;
            $sale->quantity = $data->quantity;
            $sale->unit_price = $data->unit_price;
            $sale->sale_date = $data->sale_date;
            
            if($sale->create()) {
                http_response_code(201);
                echo json_encode(array("message" => "Sale was recorded successfully"));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to record sale. Check stock availability."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Unable to record sale. Data is incomplete"));
        }
        break;
        
    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->id)) {
            $sale->id = $data->id;
            
            if($sale->delete()) {
                http_response_code(200);
                echo json_encode(array("message" => "Sale was deleted successfully"));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to delete sale"));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Unable to delete sale. Data is incomplete"));
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(array("message" => "Method not allowed"));
        break;
}
?>