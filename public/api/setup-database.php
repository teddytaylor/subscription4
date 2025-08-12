<?php
/**
 * Database Setup Script for User Subscription Workflow
 * Creates necessary tables for the prototype
 */

try {
    // Database connection
    $host = 'db';
    $dbname = 'db';
    $username = 'db';
    $password = 'db';
    
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "<h2>Setting up database for User Subscription Workflow...</h2>\n";
    
    // Create users table
    $createUsersTable = "
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            first_name VARCHAR(100) NOT NULL,
            last_name VARCHAR(100) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            company VARCHAR(255),
            role VARCHAR(100),
            team_size VARCHAR(50),
            newsletter_opt_in BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_email (email),
            INDEX idx_created_at (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ";
    
    $pdo->exec($createUsersTable);
    echo "<p>✓ Users table created successfully</p>\n";
    
    // Create subscriptions table
    $createSubscriptionsTable = "
        CREATE TABLE IF NOT EXISTS subscriptions (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            tier ENUM('basic', 'professional', 'enterprise') NOT NULL,
            price DECIMAL(10, 2) NOT NULL,
            status ENUM('active', 'inactive', 'cancelled', 'pending') DEFAULT 'pending',
            start_date DATE DEFAULT (CURRENT_DATE),
            end_date DATE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            INDEX idx_user_id (user_id),
            INDEX idx_tier (tier),
            INDEX idx_status (status)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ";
    
    $pdo->exec($createSubscriptionsTable);
    echo "<p>✓ Subscriptions table created successfully</p>\n";
    
    // Create subscription_features table for feature tracking
    $createFeaturesTable = "
        CREATE TABLE IF NOT EXISTS subscription_features (
            id INT AUTO_INCREMENT PRIMARY KEY,
            tier ENUM('basic', 'professional', 'enterprise') NOT NULL,
            feature_name VARCHAR(255) NOT NULL,
            feature_description TEXT,
            is_included BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_tier (tier)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ";
    
    $pdo->exec($createFeaturesTable);
    echo "<p>✓ Subscription features table created successfully</p>\n";
    
    // Insert default subscription features
    $features = [
        // Basic tier features
        ['basic', 'Core development tools', 'Essential development environment and tools'],
        ['basic', 'Basic project templates', 'Starter templates for common project types'],
        ['basic', 'Community support', 'Access to community forums and documentation'],
        ['basic', '5GB storage', 'Cloud storage for projects and assets'],
        ['basic', 'Standard deployment', 'Basic deployment capabilities'],
        
        // Professional tier features (includes all basic features)
        ['professional', 'Core development tools', 'Essential development environment and tools'],
        ['professional', 'Basic project templates', 'Starter templates for common project types'],
        ['professional', 'Community support', 'Access to community forums and documentation'],
        ['professional', '50GB storage', 'Expanded cloud storage for larger projects'],
        ['professional', 'Advanced deployment options', 'Multiple deployment targets and CI/CD integration'],
        ['professional', 'Advanced development suite', 'Premium development tools and extensions'],
        ['professional', 'Premium templates & components', 'Professional-grade templates and reusable components'],
        ['professional', 'Priority support', 'Faster response times and dedicated support channels'],
        ['professional', 'Team collaboration tools', 'Real-time collaboration and project sharing'],
        ['professional', 'API access', 'RESTful API access for integrations'],
        
        // Enterprise tier features (includes all previous features)
        ['enterprise', 'Complete development platform', 'Full-featured development environment'],
        ['enterprise', 'Custom templates & integrations', 'Tailored solutions for enterprise needs'],
        ['enterprise', 'Dedicated support engineer', 'Personal support engineer assigned to account'],
        ['enterprise', 'Unlimited storage', 'No limits on project storage and assets'],
        ['enterprise', 'Enterprise deployment', 'Advanced deployment with monitoring and scaling'],
        ['enterprise', 'Advanced team management', 'Comprehensive user and permission management'],
        ['enterprise', 'Full API suite', 'Complete API access with advanced features'],
        ['enterprise', 'Custom integrations', 'Bespoke integrations with existing systems'],
        ['enterprise', 'SLA guarantee', '99.9% uptime guarantee with service level agreement']
    ];
    
    $insertFeature = $pdo->prepare("
        INSERT IGNORE INTO subscription_features (tier, feature_name, feature_description) 
        VALUES (?, ?, ?)
    ");
    
    foreach ($features as $feature) {
        $insertFeature->execute($feature);
    }
    
    echo "<p>✓ Default subscription features inserted</p>\n";
    
    // Create analytics table for tracking
    $createAnalyticsTable = "
        CREATE TABLE IF NOT EXISTS registration_analytics (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            tier VARCHAR(50),
            company VARCHAR(255),
            role VARCHAR(100),
            team_size VARCHAR(50),
            registration_date DATE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
            INDEX idx_tier (tier),
            INDEX idx_registration_date (registration_date)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ";
    
    $pdo->exec($createAnalyticsTable);
    echo "<p>✓ Analytics table created successfully</p>\n";
    
    // Insert some sample data for demonstration
    echo "<h3>Inserting sample data...</h3>\n";
    
    $sampleUsers = [
        ['John', 'Doe', 'john.doe@example.com', 'Tech Corp', 'developer', '2-5'],
        ['Jane', 'Smith', 'jane.smith@example.com', 'StartupXYZ', 'engineer', '6-20'],
        ['Mike', 'Johnson', 'mike.johnson@example.com', 'Enterprise Inc', 'architect', '50+']
    ];
    
    $insertUser = $pdo->prepare("
        INSERT IGNORE INTO users (first_name, last_name, email, company, role, team_size, newsletter_opt_in) 
        VALUES (?, ?, ?, ?, ?, ?, 1)
    ");
    
    foreach ($sampleUsers as $user) {
        $insertUser->execute($user);
    }
    
    echo "<p>✓ Sample users inserted</p>\n";
    
    // Get current table counts
    $userCount = $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
    $subscriptionCount = $pdo->query("SELECT COUNT(*) FROM subscriptions")->fetchColumn();
    $featureCount = $pdo->query("SELECT COUNT(*) FROM subscription_features")->fetchColumn();
    
    echo "<h3>Database Setup Complete!</h3>\n";
    echo "<ul>\n";
    echo "<li>Users: $userCount records</li>\n";
    echo "<li>Subscriptions: $subscriptionCount records</li>\n";
    echo "<li>Features: $featureCount records</li>\n";
    echo "</ul>\n";
    
    echo "<p><strong>Database is ready for the User Subscription Workflow prototype!</strong></p>\n";
    echo "<p><a href='../index.html'>← Back to Prototype</a></p>\n";
    
} catch (PDOException $e) {
    echo "<h3>Database Error:</h3>\n";
    echo "<p style='color: red;'>Error: " . $e->getMessage() . "</p>\n";
    echo "<p>Please check your DDEV configuration and ensure the database is running.</p>\n";
}
?>
