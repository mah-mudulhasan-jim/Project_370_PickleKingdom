<?php
// api_products.php
header('Content-Type: application/json');
include 'db_connect.php';

// Fetch approved products
$sql = "SELECT product_id as id, product_name as name, description, 
        base_price as price, weight, ingredients, quantity_in_stock 
        FROM Products 
        WHERE approval_status = 'approved'";

$result = $conn->query($sql);
$products = [];

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        // Assign emoji based on name (since we don't have real images yet)
        $icon = "🥒"; 
        if (stripos($row['name'], 'Mango') !== false) $icon = "🥭";
        elseif (stripos($row['name'], 'Lime') !== false) $icon = "🍋";
        elseif (stripos($row['name'], 'Garlic') !== false) $icon = "🧄";
        elseif (stripos($row['name'], 'Chili') !== false) $icon = "🌶️";
        
        $row['image'] = $icon;
        
        // Assign category for filtering
        $row['category'] = 'oil'; 
        if (stripos($row['name'], 'Sweet') !== false) $row['category'] = 'sweet';
        elseif (stripos($row['name'], 'Spicy') !== false) $row['category'] = 'spicy';
        
        $products[] = $row;
    }
}

echo json_encode($products);
$conn->close();
?>