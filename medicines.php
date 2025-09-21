<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, PUT, DELETE");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';
include_once '../models/Medicine.php';

$database = new Database();
$db = $database->getConnection();
$medicine = new Medicine($db);

$request_method = $_SERVER["REQUEST_METHOD"];

switch($request_method) {
    case 'GET':
        if(!empty($_GET["id"])) {
            // Get single medicine
            $medicine->id = intval($_GET["id"]);
            $medicine->readOne();
            
            if($medicine->name != null) {
                $medicine_arr = array(
                    "id" => $medicine->id,
                    "name" => $medicine->name,
                    "category" => $medicine->category,
                    "quantity" => $medicine->quantity,
                    "unit_price" => $medicine->unit_price,
                    "supplier" => $medicine->supplier,
                    "expiry_date" => $medicine->expiry_date
                );
                http_response_code(200);
                echo json_encode($medicine_arr);
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "Medicine not found"));
            }
        } else {
            // Get all medicines
            $stmt = $medicine->read();
            $num = $stmt->rowCount();
            
            if($num > 0) {
                $medicines_arr = array();
                $medicines_arr["records"] = array();
                
                while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    extract($row);
                    $medicine_item = array(
                        "id" => $id,
                        "name" => $name,
                        "category" => $category,
                        "quantity" => $quantity,
                        "unit_price" => $unit_price,
                        "supplier" => $supplier,
                        "expiry_date" => $expiry_date
                    );
                    array_push($medicines_arr["records"], $medicine_item);
                }
                
                http_response_code(200);
                echo json_encode($medicines_arr);
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "No medicines found"));
            }
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->name) && !empty($data->category) && 
           !empty($data->quantity) && !empty($data->unit_price) && 
           !empty($data->supplier) && !empty($data->expiry_date)) {
            
            $medicine->name = $data->name;
            $medicine->category = $data->category;
            $medicine->quantity = $data->quantity;
            $medicine->unit_price = $data->unit_price;
            $medicine->supplier = $data->supplier;
            $medicine->expiry_date = $data->expiry_date;
            
            if($medicine->create()) {
                http_response_code(201);
                echo json_encode(array("message" => "Medicine was created successfully"));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to create medicine"));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Unable to create medicine. Data is incomplete"));
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->id)) {
            $medicine->id = $data->id;
            $medicine->name = $data->name;
            $medicine->category = $data->category;
            $medicine->quantity = $data->quantity;
            $medicine->unit_price = $data->unit_price;
            $medicine->supplier = $data->supplier;
            $medicine->expiry_date = $data->expiry_date;
            
            if($medicine->update()) {
                http_response_code(200);
                echo json_encode(array("message" => "Medicine was updated successfully"));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to update medicine"));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Unable to update medicine. Data is incomplete"));
        }
        break;
        
    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->id)) {
            $medicine->id = $data->id;
            
            if($medicine->delete()) {
                http_response_code(200);
                echo json_encode(array("message" => "Medicine was deleted successfully"));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to delete medicine"));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Unable to delete medicine. Data is incomplete"));
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(array("message" => "Method not allowed"));
        break;
}
?>