<?php
// get_reviews.php
header('Content-Type: application/json');
include 'db_connect.php';

// 1. HANDLE POST REQUEST (Saving a review)
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);

    if (isset($input['product_id'], $input['user_id'], $input['rating'], $input['comment'])) {
        $product_id = $conn->real_escape_string($input['product_id']);
        $user_id = $conn->real_escape_string($input['user_id']);
        $rating = $conn->real_escape_string($input['rating']);
        $comment = $conn->real_escape_string($input['comment']);

        $sql = "INSERT INTO Reviews (product_id, user_id, rating, comment) VALUES ('$product_id', '$user_id', '$rating', '$comment')";

        if ($conn->query($sql) === TRUE) {
            echo json_encode(["status" => "success", "message" => "Review saved successfully"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Error: " . $conn->error]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "Missing required fields"]);
    }
    exit;
}

// 2. HANDLE GET REQUEST (Fetching reviews)
$sql = "SELECT r.review_id, r.rating, r.comment, r.created_at, u.username, p.product_name, r.product_id 
        FROM Reviews r
        JOIN Users u ON r.user_id = u.user_id
        JOIN Products p ON r.product_id = p.product_id
        ORDER BY r.created_at DESC";

$result = $conn->query($sql);

$reviews = [];
if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $reviews[] = [
            "review_id" => $row["review_id"],
            "product_id" => $row["product_id"],
            "user_name" => $row["username"],
            "rating" => (int)$row["rating"],
            "comment" => $row["comment"],
            "date" => date("Y-m-d", strtotime($row["created_at"]))
        ];
    }
}

echo json_encode($reviews);

$conn->close();
?>