<?php
// api_ai_search.php
header('Content-Type: application/json');
include 'db_connect.php';

// 1. Get User's Query
$input = json_decode(file_get_contents('php://input'), true);
$userQuery = isset($input['query']) ? $input['query'] : '';

if (empty($userQuery)) {
    echo json_encode([]);
    exit;
}

// 2. Fetch All Products (Context for the AI)
$sql = "SELECT product_id as id, product_name as name, ingredients, description, base_price as price, weight FROM Products WHERE approval_status = 'approved'";
$result = $conn->query($sql);
$allProducts = [];

while($row = $result->fetch_assoc()) {
    $allProducts[] = $row;
}

// 3. Construct the Prompt
// We combine the system instruction and the data into one message for Gemini
$systemInstruction = "You are a pickle recommendation engine. 
I will provide a list of available products in JSON format.
The user will describe what they want.
You must return a JSON ARRAY of the products that best match their description.
Do not return any conversational text, ONLY the JSON array.
If nothing matches, return an empty array [].
";

$promptData = "User Request: '$userQuery'. \n\n Available Products: " . json_encode($allProducts);

// 4. Call Google Gemini API (Free Tier)
$apiKey = 'AIzaSyDHdDpLimFJ4U5P2ZMA4TZeUy-WYgZxFG4'; // <--- PASTE YOUR GOOGLE KEY HERE
$url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" . $apiKey;

$data = [
    "contents" => [
        [
            "parts" => [
                ["text" => $systemInstruction . "\n\n" . $promptData]
            ]
        ]
    ]
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json'
]);

// Disable SSL verification for XAMPP localhost (Fixes connection issues)
curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, 0);

$response = curl_exec($ch);

if(curl_errno($ch)) {
    echo json_encode(["status" => "error", "message" => curl_error($ch)]);
    exit;
}

curl_close($ch);

// 5. Process Gemini Response
$resultData = json_decode($response, true);

// Navigate through Google's complex JSON structure
if (isset($resultData['candidates'][0]['content']['parts'][0]['text'])) {
    $aiText = $resultData['candidates'][0]['content']['parts'][0]['text'];
    
    // Clean up markdown formatting (Gemini likes to add ```json ... ```)
    $aiText = str_replace("```json", "", $aiText);
    $aiText = str_replace("```", "", $aiText);
    $aiText = trim($aiText);
    
    echo $aiText; // Output the clean JSON list of products
} else {
    // If AI fails or returns safety block, return empty or error
    echo json_encode([]); 
}
?>