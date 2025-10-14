import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

export function AuthForm() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [message, setMessage] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                setMessage("Check your email to confirm your account.");
            } else {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                setMessage("Login successful!");
                navigate("/talent");
            }
        } catch (error: unknown) {
            if (error instanceof Error) {
                setMessage(error.message);
            } else {
                setMessage("An unknown error occurred.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleReset = async () => {
        if (!email) {
            setMessage("Enter your email to reset password.");
            return;
        }
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + "/auth",
        });
        if (error) setMessage(error.message);
        else setMessage("Password reset email sent.");
    };

    return (
        <div className="w-full max-w-md mx-auto bg-gradient-to-br from-blue-50 to-indigo-50 p-1 rounded-3xl shadow-xl">
            <div className="bg-white rounded-2xl p-8">
                <h2 className="text-2xl font-bold mb-4 text-center">{isSignUp ? "Create Account" : "Sign In"}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="email"
                        placeholder="Email address"
                        className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 rounded-lg transition-all shadow-md hover:shadow-lg"
                    >
                        {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Sign In"}
                    </button>
                </form>
                <div className="flex items-center justify-between mt-3 text-sm">
                    <button className="text-blue-600" onClick={handleReset}>Forgot password?</button>
                    <button
                        className="text-blue-600 font-medium"
                        onClick={() => setIsSignUp(!isSignUp)}
                    >
                        {isSignUp ? "Sign In" : "Sign Up"}
                    </button>
                </div>
                {message && <p className="text-center text-sm mt-3 text-gray-600">{message}</p>}
                <div className="text-center mt-4">
                    <button className="text-xs text-gray-500 underline" onClick={() => navigate("/")}>Back to Home</button>
                </div>
            </div>
        </div>
    );
}
