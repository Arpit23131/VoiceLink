const userService = require("./user.service");

async function searchUsers(req, res) {

    try {

        const query = req.query.query;

        if (!query || query.trim() === "") {

            return res.status(400).json({
                success: false,
                message: "Search query required"
            });

        }

        const users = await userService.searchUsers(
            query,
            req.user.id
        );

        return res.json({
            success: true,
            data: users
        });

    }

    catch (error) {

        console.log(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

}

module.exports = {
    searchUsers
};