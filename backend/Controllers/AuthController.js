const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require("../Models/User");



// This function creates a secure token to keep the user logged in after signup
const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '3d' // The user will stay logged in for 3 days
    });
};

const signup = async (req, res) => {
    // It's best practice to use validation middleware (like Joi) before this
    // function runs to ensure the data is clean.
    
    try {
        const { name, email, password } = req.body;

        console.log("--- Signup Request Received ---");
        
        // 1. Check if the user already exists
        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            return res.status(409) // 409 Conflict is a more specific status code
                .json({ message: 'User with this email already exists.', success: false });
        }
        
        // 2. Hash the password before saving (never save plain text passwords)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        // 3. Create and save the new user with the hashed password
        const newUser = await UserModel.create({
            name,
            email,
            password: hashedPassword
        });
        
        // 4. Create a session token (JWT) for the new user
        const token = createToken(newUser._id);
        
        console.log("--- User Saved to DB Successfully! ---");

        // 5. Send a success response with the token
        res.status(201) // 201 Created is the correct status for creating a resource
            .json({
                message: "Signup successful!",
                success: true,
                token, // Send token so the frontend can log the user in
                name: newUser.name // Useful for greeting the user on the frontend
            });

    } catch (err) {
        // 6. Log the actual error on the server for easier debugging
        console.error("!!! ERROR during signup:", err); 
        
        res.status(500)
            .json({
                message: "Internal server error",
                success: false
            });
    }
};


const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await UserModel.findOne({ email });
        const errorMsg = 'Auth failed email or password is wrong';
        if (!user) {
            return res.status(403)
                .json({ message: errorMsg, success: false });
        }
        const isPassEqual = await bcrypt.compare(password, user.password);
        if (!isPassEqual) {
            return res.status(403)
                .json({ message: errorMsg, success: false });
        }
        const jwtToken = jwt.sign(
            { email: user.email, _id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        )

        res.status(200)
            .json({
                message: "Login Success",
                success: true,
                jwtToken,
                email,
                name: user.name
            })
    } catch (err) {
        res.status(500)
            .json({
                message: "Internal server errror",
                success: false
            })
    }
}

module.exports = {
    signup,
    login
}