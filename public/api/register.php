<?php
/**
 * User Registration API Endpoint
 * Handles subscription registration for The Brick Factory prototype
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

try {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $requiredFields = ['firstName', 'lastName', 'email', 'selectedTier'];
    $errors = [];
    
    foreach ($requiredFields as $field) {
        if (empty($input[$field])) {
            $errors[] = ucfirst($field) . ' is required';
        }
    }
    
    // Validate email format
    if (!empty($input['email']) && !filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Invalid email format';
    }
    
    // Validate subscription tier
    $validTiers = ['basic', 'professional', 'enterprise'];
    if (!empty($input['selectedTier']) && !in_array($input['selectedTier'], $validTiers)) {
        $errors[] = 'Invalid subscription tier';
    }
    
    if (!empty($errors)) {
        http_response_code(400);
        echo json_encode(['error' => 'Validation failed', 'details' => $errors]);
        exit();
    }
    
    // Database connection (using DDEV MySQL)
    $db = connectToDatabase();
    
    // Check if email already exists
    $stmt = $db->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$input['email']]);
    
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(['error' => 'Email already registered']);
        exit();
    }
    
    // Insert new user
    $userId = createUser($db, $input);
    
    // Create subscription record
    $subscriptionId = createSubscription($db, $userId, $input['selectedTier']);
    
    // Log the registration
    logRegistration($input);
    
    // Return success response
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful',
        'userId' => $userId,
        'subscriptionId' => $subscriptionId,
        'tier' => $input['selectedTier']
    ]);
    
} catch (Exception $e) {
    error_log('Registration error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Internal server error']);
}

/**
 * Connect to the database
 */
function connectToDatabase() {
    $host = 'db';  // DDEV database container
    $dbname = 'db';
    $username = 'db';
    $password = 'db';
    
    try {
        $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return $pdo;
    } catch (PDOException $e) {
        throw new Exception('Database connection failed: ' . $e->getMessage());
    }
}

/**
 * Create a new user record
 */
function createUser($db, $data) {
    $sql = "INSERT INTO users (first_name, last_name, email, company, role, team_size, newsletter_opt_in, created_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW())";
    
    $stmt = $db->prepare($sql);
    $stmt->execute([
        $data['firstName'],
        $data['lastName'],
        $data['email'],
        $data['company'] ?? null,
        $data['role'] ?? null,
        $data['teamSize'] ?? null,
        isset($data['newsletter']) ? 1 : 0
    ]);
    
    return $db->lastInsertId();
}

/**
 * Create a subscription record
 */
function createSubscription($db, $userId, $tier) {
    $tierPrices = [
        'basic' => 29,
        'professional' => 79,
        'enterprise' => 199
    ];
    
    $sql = "INSERT INTO subscriptions (user_id, tier, price, status, created_at) 
            VALUES (?, ?, ?, 'active', NOW())";
    
    $stmt = $db->prepare($sql);
    $stmt->execute([
        $userId,
        $tier,
        $tierPrices[$tier]
    ]);
    
    return $db->lastInsertId();
}

/**
 * Log registration for analytics
 */
function logRegistration($data) {
    $logEntry = [
        'timestamp' => date('Y-m-d H:i:s'),
        'email' => $data['email'],
        'tier' => $data['selectedTier'],
        'company' => $data['company'] ?? 'N/A',
        'role' => $data['role'] ?? 'N/A',
        'team_size' => $data['teamSize'] ?? 'N/A'
    ];
    
    // Log to file for prototype purposes
    $logFile = __DIR__ . '/../logs/registrations.log';
    $logDir = dirname($logFile);
    
    if (!is_dir($logDir)) {
        mkdir($logDir, 0755, true);
    }
    
    file_put_contents($logFile, json_encode($logEntry) . "\n", FILE_APPEND | LOCK_EX);
}
?>
