<?php
class Sale {
    private $conn;
    private $table_name = "sales";

    public $id;
    public $customer_name;
    public $customer_phone;
    public $medicine_id;
    public $quantity;
    public $unit_price;
    public $total_amount;
    public $sale_date;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create sale
    public function create() {
        // Start transaction
        $this->conn->beginTransaction();
        
        try {
            // Check if enough stock is available
            $stock_query = "SELECT quantity FROM medicines WHERE id = :medicine_id";
            $stock_stmt = $this->conn->prepare($stock_query);
            $stock_stmt->bindParam(":medicine_id", $this->medicine_id);
            $stock_stmt->execute();
            
            $current_stock = $stock_stmt->fetchColumn();
            
            if($current_stock < $this->quantity) {
                throw new Exception("Insufficient stock available");
            }
            
            // Insert sale record
            $query = "INSERT INTO " . $this->table_name . " 
                      SET customer_name=:customer_name, customer_phone=:customer_phone, 
                          medicine_id=:medicine_id, quantity=:quantity, 
                          unit_price=:unit_price, total_amount=:total_amount, sale_date=:sale_date";
            
            $stmt = $this->conn->prepare($query);
            
            // Calculate total amount
            $this->total_amount = $this->quantity * $this->unit_price;
            
            // Sanitize and bind
            $this->customer_name = htmlspecialchars(strip_tags($this->customer_name));
            $this->customer_phone = htmlspecialchars(strip_tags($this->customer_phone));
            $this->medicine_id = htmlspecialchars(strip_tags($this->medicine_id));
            $this->quantity = htmlspecialchars(strip_tags($this->quantity));
            $this->unit_price = htmlspecialchars(strip_tags($this->unit_price));
            $this->sale_date = htmlspecialchars(strip_tags($this->sale_date));
            
            $stmt->bindParam(":customer_name", $this->customer_name);
            $stmt->bindParam(":customer_phone", $this->customer_phone);
            $stmt->bindParam(":medicine_id", $this->medicine_id);
            $stmt->bindParam(":quantity", $this->quantity);
            $stmt->bindParam(":unit_price", $this->unit_price);
            $stmt->bindParam(":total_amount", $this->total_amount);
            $stmt->bindParam(":sale_date", $this->sale_date);
            
            $stmt->execute();
            
            // Update medicine stock
            $stock_update_query = "UPDATE medicines SET quantity = quantity - :quantity WHERE id = :medicine_id";
            $stock_update_stmt = $this->conn->prepare($stock_update_query);
            $stock_update_stmt->bindParam(":quantity", $this->quantity);
            $stock_update_stmt->bindParam(":medicine_id", $this->medicine_id);
            $stock_update_stmt->execute();
            
            // Commit transaction
            $this->conn->commit();
            return true;
            
        } catch(Exception $e) {
            // Rollback transaction
            $this->conn->rollBack();
            return false;
        }
    }

    // Read all sales
    public function read() {
        $query = "SELECT s.*, m.name as medicine_name 
                  FROM " . $this->table_name . " s
                  LEFT JOIN medicines m ON s.medicine_id = m.id 
                  ORDER BY s.sale_date DESC, s.id DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }

    // Read sales by date range
    public function readByDateRange($start_date, $end_date) {
        $query = "SELECT s.*, m.name as medicine_name 
                  FROM " . $this->table_name . " s
                  LEFT JOIN medicines m ON s.medicine_id = m.id 
                  WHERE s.sale_date BETWEEN :start_date AND :end_date
                  ORDER BY s.sale_date DESC, s.id DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":start_date", $start_date);
        $stmt->bindParam(":end_date", $end_date);
        $stmt->execute();
        return $stmt;
    }

    // Delete sale
    public function delete() {
        // Start transaction
        $this->conn->beginTransaction();
        
        try {
            // Get sale details first
            $get_query = "SELECT medicine_id, quantity FROM " . $this->table_name . " WHERE id = :id";
            $get_stmt = $this->conn->prepare($get_query);
            $get_stmt->bindParam(":id", $this->id);
            $get_stmt->execute();
            
            $sale_data = $get_stmt->fetch(PDO::FETCH_ASSOC);
            
            if(!$sale_data) {
                throw new Exception("Sale not found");
            }
            
            // Delete sale record
            $query = "DELETE FROM " . $this->table_name . " WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $this->id = htmlspecialchars(strip_tags($this->id));
            $stmt->bindParam(":id", $this->id);
            $stmt->execute();
            
            // Restore medicine stock
            $stock_update_query = "UPDATE medicines SET quantity = quantity + :quantity WHERE id = :medicine_id";
            $stock_update_stmt = $this->conn->prepare($stock_update_query);
            $stock_update_stmt->bindParam(":quantity", $sale_data['quantity']);
            $stock_update_stmt->bindParam(":medicine_id", $sale_data['medicine_id']);
            $stock_update_stmt->execute();
            
            // Commit transaction
            $this->conn->commit();
            return true;
            
        } catch(Exception $e) {
            // Rollback transaction
            $this->conn->rollBack();
            return false;
        }
    }

    // Get total sales amount
    public function getTotalSales($start_date = null, $end_date = null) {
        if($start_date && $end_date) {
            $query = "SELECT SUM(total_amount) as total FROM " . $this->table_name . " 
                      WHERE sale_date BETWEEN :start_date AND :end_date";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(":start_date", $start_date);
            $stmt->bindParam(":end_date", $end_date);
        } else {
            $query = "SELECT SUM(total_amount) as total FROM " . $this->table_name;
            $stmt = $this->conn->prepare($query);
        }
        
        $stmt->execute();
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row['total'] ? $row['total'] : 0;
    }
}
?>