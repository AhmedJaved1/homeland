<?php
class Medicine {
    private $conn;
    private $table_name = "medicines";

    public $id;
    public $name;
    public $category;
    public $quantity;
    public $unit_price;
    public $supplier;
    public $expiry_date;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Get all medicines
    public function read() {
        $query = "SELECT * FROM " . $this->table_name . " ORDER BY name ASC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }

    // Create medicine
    public function create() {
        $query = "INSERT INTO " . $this->table_name . " 
                  SET name=:name, category=:category, quantity=:quantity, 
                      unit_price=:unit_price, supplier=:supplier, expiry_date=:expiry_date";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize
        $this->name = htmlspecialchars(strip_tags($this->name));
        $this->category = htmlspecialchars(strip_tags($this->category));
        $this->quantity = htmlspecialchars(strip_tags($this->quantity));
        $this->unit_price = htmlspecialchars(strip_tags($this->unit_price));
        $this->supplier = htmlspecialchars(strip_tags($this->supplier));
        $this->expiry_date = htmlspecialchars(strip_tags($this->expiry_date));
        
        // Bind values
        $stmt->bindParam(":name", $this->name);
        $stmt->bindParam(":category", $this->category);
        $stmt->bindParam(":quantity", $this->quantity);
        $stmt->bindParam(":unit_price", $this->unit_price);
        $stmt->bindParam(":supplier", $this->supplier);
        $stmt->bindParam(":expiry_date", $this->expiry_date);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Update medicine
    public function update() {
        $query = "UPDATE " . $this->table_name . " 
                  SET name=:name, category=:category, quantity=:quantity, 
                      unit_price=:unit_price, supplier=:supplier, expiry_date=:expiry_date
                  WHERE id=:id";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize
        $this->name = htmlspecialchars(strip_tags($this->name));
        $this->category = htmlspecialchars(strip_tags($this->category));
        $this->quantity = htmlspecialchars(strip_tags($this->quantity));
        $this->unit_price = htmlspecialchars(strip_tags($this->unit_price));
        $this->supplier = htmlspecialchars(strip_tags($this->supplier));
        $this->expiry_date = htmlspecialchars(strip_tags($this->expiry_date));
        $this->id = htmlspecialchars(strip_tags($this->id));
        
        // Bind values
        $stmt->bindParam(":name", $this->name);
        $stmt->bindParam(":category", $this->category);
        $stmt->bindParam(":quantity", $this->quantity);
        $stmt->bindParam(":unit_price", $this->unit_price);
        $stmt->bindParam(":supplier", $this->supplier);
        $stmt->bindParam(":expiry_date", $this->expiry_date);
        $stmt->bindParam(":id", $this->id);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Delete medicine
    public function delete() {
        $query = "DELETE FROM " . $this->table_name . " WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        
        $this->id = htmlspecialchars(strip_tags($this->id));
        $stmt->bindParam(":id", $this->id);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Get single medicine
    public function readOne() {
        $query = "SELECT * FROM " . $this->table_name . " WHERE id = :id LIMIT 0,1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $this->id);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if($row) {
            $this->name = $row['name'];
            $this->category = $row['category'];
            $this->quantity = $row['quantity'];
            $this->unit_price = $row['unit_price'];
            $this->supplier = $row['supplier'];
            $this->expiry_date = $row['expiry_date'];
        }
    }

    // Update stock (for sales and purchases)
    public function updateStock($quantity, $operation = 'add') {
        if($operation == 'subtract') {
            $query = "UPDATE " . $this->table_name . " SET quantity = quantity - :quantity WHERE id = :id";
        } else {
            $query = "UPDATE " . $this->table_name . " SET quantity = quantity + :quantity WHERE id = :id";
        }
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":quantity", $quantity);
        $stmt->bindParam(":id", $this->id);
        
        return $stmt->execute();
    }

    // Get low stock items (less than 10)
    public function getLowStock() {
        $query = "SELECT * FROM " . $this->table_name . " WHERE quantity < 10 ORDER BY quantity ASC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }

    // Get expiring medicines (within 30 days)
    public function getExpiring() {
        $query = "SELECT * FROM " . $this->table_name . " 
                  WHERE expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) 
                  ORDER BY expiry_date ASC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }
}
?>