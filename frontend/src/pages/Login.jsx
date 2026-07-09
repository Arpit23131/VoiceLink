import { useState } from "react";
import { connectSocket } from "../socket/socket";

import Card from "../components/Card";
import Input from "../components/Input";
import Button from "../components/Button";

import { login } from "../services/authService";
import { saveToken } from "../services/auth";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    async function handleLogin() {

        try {

            const response = await login({

                username,

                password

            });

            const token = response.data.token;

            saveToken(token);

            connectSocket(token);

            navigate("/home");

        }

        catch (error) {

            alert(

                error.response?.data?.message ||

                "Login Failed"

            );

        }

    }

    return (

        <div className="min-h-screen bg-zinc-950 flex items-center justify-center">

            <Card>

                <h1 className="text-3xl text-white font-bold mb-8">

                    VoiceLink

                </h1>

                <div className="space-y-4">

                    <Input
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    <Input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <Button onClick={handleLogin}>

                        Login

                    </Button>

                    <p className="text-gray-400 text-center">

                        Don't have an account?

                        <Link

                            className="text-indigo-500 ml-2"

                            to="/signup"

                        >

                            Signup

                        </Link>

                    </p>

                </div>

            </Card>

        </div>

    );

}