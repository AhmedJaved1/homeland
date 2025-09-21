<?php
class Purchase {
    private $conn;
    private $table_name = "purchases";

    public $id;
    public $supplier_name;
    public $medicine_id;
    public $quantity;
    public $unit_price;
    public $total_amount;
    public $purchase_date;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create purchase
    public function create() {
        // Start transaction
        $this->conn->beginTransaction();
        
        try {
            // Insert purchase record
            $query = "INSERT INTO " . $this->table_name . " 
                      SET supplier_name=:supplier_name, medicine_id=:medicine_id, 
                          quantity=:quantity, unit_price=:unit_price, 
                          total_amount=:total_amount, purchase_date=:purchase_date";
            
            $stmt = $this->conn->prepare($query);
            
            // Calculate total amount
            $this->total_amount = $this->quantity * $this->unit_price;
            
            // Sanitize and bind
            $this->supplier_name = htmlspecialchars(strip_tags($this->supplier_name));
            $this->medicine_id = htmlspecialchars(strip_tags($this->medicine_id));
            $this->quantity = htmlspecialchars(strip_tags($this->quantity));
            $this->unit_price = htmlspecialchars(strip_tags($this->unit_price));
            $this->purchase_date = htmlspecialchars(strip_tags($this->purchase_date));
            
            $stmt->bindParam(":supplier_name", $this->supplier_name);
            $stmt->bindParam(":medicine_id", $this->medicine_id);
            $stmt->bindParam(":quantity", $this->quantity);
            $stmt->bindParam(":unit_price", $this->unit_price);
            $stmt->bindParam(":total_amount", $this->total_amount);
            $stmt->bindParam(":purchase_date", $this->purchase_date);
            
            $stmt->execute();
            
            // Update medicine stock (add to inventory)
            $stock_update_query = "UPDATE medicines SET quantity = quantity + :quantity WHERE id = :medicine_id";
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

    // Read all purchases
    public function read() {
        $query = "SELECT p.*, m.name as medicine_name 
                  FROM " . $this->table_name . " p
                  LEFT JOIN medicines m ON p.medicine_id = m.id 
                  ORDER BY p.purchase_date DESC, p.id DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }

    // Read purchases by date range
    public function readByDateRange($start_date, $end_date) {
        $query = "SELECT p.*, m.name as medicine_name 
                  FROM " . $this->table_name . " p
                  LEFT JOIN medicines m ON p.medicine_id = m.id 
                  WHERE p.purchase_date BETWEEN :start_date AND :end_date
                  ORDER BY p.purchase_date DESC, p.id DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":start_date", $start_date);
        $stmt->bindParam(":end_date", $end_date);
        $stmt->execute();
        return $stmt;
    }

    // Delete purchase
    public function delete() {
        // Start transaction
        $this->conn->beginTransaction();
        
        try {
            // Get purchase details first
            $get_query = "SELECT medicine_id, quantity FROM " . $this->table_name . " WHERE id = :id";
            $get_stmt = $this->conn->prepare($get_query);
            $get_stmt->bindParam(":id", $this->id);
            $get_stmt->execute();
            
            $purchase_data = $get_stmt->fetch(PDO::FETCH_ASSOC);
            
            if(!$purchase_data) {
                throw new Exception("Purchase not found");
            }
            
            // Check if we have enough stock to deduct
            $stock_query = "SELECT quantity FROM medicines WHERE id = :medicine_id";
            $stock_stmt = $this->conn->prepare($stock_query);
            $stock_stmt->bindParam(":medicine_id", $purchase_data['medicine_id']);
            $stock_stmt->execute();
            
            $current_stock = $stock_stmt->fetchColumn();
            
            if($current_stock < $purchase_data['quantity']) {
                throw new Exception("Cannot delete purchase - insufficient stock to deduct");
            }
            
            // Delete purchase record
            $query = "DELETE FROM " . $this->table_name . " WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $this->id = htmlspecialchars(strip_tags($this->id));
            $stmt->bindParam(":id", $this->id);
            $stmt->execute();
            
            // Reduce medicine stock
            $stock_update_query = "UPDATE medicines SET quantity = quantity - :quantity WHERE id = :medicine_id";
            $stock_update_stmt = $this->conn->prepare($stock_update_query);
            $stock_update_stmt->bindParam(":quantity", $purchase_data['quantity']);
            $stock_update_stmt->bindParam(":medicine_id", $purchase_data['medicine_id']);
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

    // Get total purchases amount
    public function getTotalPurchases($start_date = null, $end_date = null) {
        if($start_date && $end_date) {
            $query = "SELECT SUM(total_amount) as total FROM " . $this->table_name . " 
                      WHERE purchase_date BETWEEN :start_date AND :end_date";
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