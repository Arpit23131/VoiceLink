import { useState } from "react";

import Card from "../components/Card";
import Input from "../components/Input";
import Button from "../components/Button";

import { signup } from "../services/authService";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {

    const navigate = useNavigate();

    const [displayName, setDisplayName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    async function handleSignup() {

        try {

            await signup({

                displayName,

                username,

                password

            });

            alert("Account Created Successfully!");

            navigate("/");

        }

        catch (error) {

            console.log(error);

            console.log(error.response);

            console.log(error.response?.data);

            alert(
                error.response?.data?.message ||
                error.message ||
                "Signup Failed"
            );

        }

    }

    return (

        <div className="min-h-screen bg-zinc-950 flex items-center justify-center">

            <Card>

                <h1 className="text-3xl text-white font-bold mb-8">

                    Create Account

                </h1>

                <div className="space-y-4">

                    <Input
                        placeholder="Display Name"
                        value={displayName}
                        onChange={(e)=>setDisplayName(e.target.value)}
                    />

                    <Input
                        placeholder="Username (Lowercase Letters Only)"
                        value={username}
                        onChange={(e)=>setUsername(e.target.value)}
                    />

                    <Input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e)=>setPassword(e.target.value)}
                    />

                    <Button onClick={handleSignup}>

                        Signup

                    </Button>
                    <p className="text-gray-400 text-center">

                        Already have an account?

                        <Link

                            className="text-indigo-500 ml-2"

                            to="/"

                        >

                            Login

                        </Link>

                    </p>

                </div>

            </Card>

        </div>

    );

}