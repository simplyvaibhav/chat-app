import { useState } from "react";
import { Link,useNavigate } from "react-router-dom";
import {api} from "../api/axios.js";
import {useAuthStore} from "../store/authStore.js";

export default function Login(){
    const [form,setForm]= useState({email:"",password:""});
    const [error ,setError]= useState("");
    const [loading,setLoading]=useState(false);
    const setAuth=useAuthStore((s)=>s.setAuth);
    const navigate = useNavigate();

    const onChange = (e)=> setForm({...form,[e.target.name]:e.target.value});

    const onSubmit = async(e)=>{
        e.preventDefault ();
        setError("");
        setLoading(true);
        try {
            const {data} = await api.post("/auth/login",form);
            setAuth(data.user,data.token);
            navigate("/");

        } catch (err) {
            setError(err.response?.data?.message || "Login Failed");
        } finally{
            setLoading(false);
        }
        
    };

    return(
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <form onSubmit={onSubmit } className="bg-white p-6 rounded-lg shadow w-80 space-y">
                <h1 className="text-xl font-semibold">Login</h1>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <input name="email" type="email" placeholder="Email" value={form.email} 
                onChange={onChange} className="w-full border rounded px-3 py-2 " required />
                <input name="password" type="password" placeholder="Password" value={form.password} 
                onChange={onChange} className="w-full border ronded px-3 py-2" required/>
                <button disabled = {loading}
                    className="w-full bg-blue-600 text-white rounded py-2 disabled:opacity-50">
                        {loading ? "Logging in...":"Login"}
                    </button>
                <p className="text-sm">
                    No account?<Link to="/register" className="text-blue-600">Register</Link>
                </p>
            </form>

        </div>
    );
}