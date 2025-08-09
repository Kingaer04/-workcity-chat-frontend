import React, { useEffect, useState } from 'react';

export default function SignIn() {
    const [formData, setFormData] = useState({
        hospital_UID: '',
        hospital_Email: '',
        password: ''
    });
    
    // Mock states for demonstration
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                setError(null); // Clear error after 5 seconds
            }, 5000); // 5000 milliseconds = 5 seconds

            return () => clearTimeout(timer); // Cleanup on unmount
        }
    }, [error]);

    function handleChange(event) {
        const { value, name } = event.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setLoading(true);
        try {
            // Mock API call
            setTimeout(() => {
                console.log('Sign in attempted with:', formData);
                setLoading(false);
            }, 2000);
        } catch (error) {
            setError(error.message);
            setLoading(false);
        }
    }

    return (
        <div className="p-5 relative min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800">
            {/* Animated background shapes */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 left-20 w-32 h-32 bg-white bg-opacity-10 rounded-full animate-pulse"></div>
                <div className="absolute top-40 right-32 w-24 h-24 bg-white bg-opacity-10 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
                <div className="absolute bottom-32 left-40 w-20 h-20 bg-white bg-opacity-10 rounded-full animate-pulse" style={{animationDelay: '2s'}}></div>
                <div className="absolute bottom-20 right-20 w-28 h-28 bg-white bg-opacity-10 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
            </div>

            {loading && (
                <div className="fixed inset-0 bg-black opacity-50 z-40"></div>
            )}
            
            <style dangerouslySetInnerHTML={{
                __html: `
                  @media (max-width: 1200px) {
                    .main-flex {
                      display: flex;
                      justify-content: center;
                      align-items: center;
                      min-height: calc(100vh - 120px);
                    }
                    .image-container {
                      display: none;
                    }
                  }
                  @media (min-width: 1201px) {
                    .main-flex {
                      display: flex;
                      justify-content: center;
                      align-items: center;
                      min-height: calc(100vh - 120px);
                    }
                    .image-container {
                      display: block;
                    }
                  }
                `
            }} />

            <div className='flex gap-3 mt-6 items-center relative z-10'>
                <div className={`w-14 h-14 bg-gradient-to-r from-orange-500 to-pink-600 rounded-xl flex items-center justify-center transition-transform duration-500 ${loading ? 'animate-bounce' : ''}`}>
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M7 4V2C7 1.45 7.45 1 8 1H16C16.55 1 17 1.45 17 2V4H20C20.55 4 21 4.45 21 5S20.55 6 20 6H19V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V6H4C3.45 6 3 5.55 3 5S3.45 4 4 4H7ZM9 3V4H15V3H9ZM7 6V19H17V6H7Z"/>
                        <path d="M9 8H15V10H9V8ZM9 12H15V14H9V12Z"/>
                    </svg>
                </div>
                <span className="text-2xl font-bold text-white">ShopFlow™</span>
            </div>

            <div className='main-flex'>
                <div className="flex flex-col gap-5 relative z-10"> 
                    <div className='flex flex-col items-center'>
                        <h3 className='font-bold text-3xl mb-2 text-white'>Log In to your account</h3>
                        <h6 className='text-lg text-white opacity-90'>Welcome! Please enter your details</h6>
                    </div>
                    <div className="flex justify-center gap-2 flex-col">
                        <label className="text-white font-medium">Store UID</label>
                        <input 
                            type="text" 
                            placeholder="Store UID" 
                            className="border p-3 rounded-lg focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white bg-opacity-95" 
                            id="hospital_UID" 
                            name="hospital_UID" 
                            onChange={handleChange} 
                            required 
                        />
                        <label className="text-white font-medium">Email</label>
                        <input 
                            type="email" 
                            placeholder="Email" 
                            className="border p-3 rounded-lg focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white bg-opacity-95" 
                            id="email" 
                            name="hospital_Email" 
                            onChange={handleChange} 
                            required 
                        />
                        <label className="text-white font-medium">Password</label> 
                        <input 
                            type="password" 
                            placeholder="Password" 
                            className="border p-3 rounded-lg focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white bg-opacity-95" 
                            id="password" 
                            name="password" 
                            onChange={handleChange} 
                            required 
                        />
                        <button 
                            disabled={loading} 
                            className="bg-green-600 text-white uppercase rounded-lg hover:opacity-95 disabled:opacity-85 p-3 mt-7"
                            onClick={handleSubmit}
                        >
                            {loading ? 'Loading...' : 'Sign In'}
                        </button>
                    </div>
                    <div className="mt-7 text-center">
                        <p className="inline mr-2 text-white opacity-70">Don't have an account?</p>
                        <span className="text-green-400 font-semibold cursor-pointer">Sign Up</span>
                    </div>
                    {error && (
                        <div className="fixed top-0 right-0 bg-red-600 text-white p-4 flex w-1/4 z-50 rounded-bl-lg shadow-lg">
                            <p className="flex-1">{error}</p>
                            <button
                                type="button"
                                onClick={() => setError(null)}
                                className="text-white font-bold ml-5 p-1 rounded hover:bg-red-700 hover:rounded-full transition"
                            >
                                &times;
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="image-container">
                <div className="w-96 h-96 absolute -top-28 right-0 bg-gradient-to-l from-white from-opacity-20 to-transparent rounded-3xl flex items-center justify-center">
                    <svg className="w-64 h-64 text-white opacity-30" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 7h-3V6a4 4 0 0 0-8 0v1H5a1 1 0 0 0-1 1v11a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8a1 1 0 0 0-1-1zM10 6a2 2 0 0 1 4 0v1h-4V6zm8 13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9h2v1a1 1 0 0 0 2 0V9h4v1a1 1 0 0 0 2 0V9h2v10z"/>
                    </svg>
                </div>
            </div>
        </div>
    );
}
