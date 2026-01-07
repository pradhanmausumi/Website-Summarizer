import { useState } from "react";
import './page.css';

function Page() {
    const [x, setX] = useState(0);
    const [y, setY] = useState(0);
    const [inputValue, setInputValue] = useState("");

    const handleInputChange = (e) => {
        setInputValue(e.target.value);
    };

    const handleSubmit = () => {
        const number = parseInt(inputValue);
        if (!isNaN(number)) {
            setX(number);
            setY(number);
        }
    };

    const handleReset = () => {
        setX(0);
        setY(0);
        setInputValue("");
    };

    return (
        <div className="main-container">
            <div className="box">
                <div className="counter">
                    <p>x: <span>{x}</span></p>
                    <button className="btn increment" onClick={() => setX(x + 1)}>Increment</button>
                </div>

                <div className="counter">
                    <p>y: <span>{y}</span></p>
                    <button 
                        className="btn decrement" 
                        onClick={() => {
                            setY(y - 1);
                        }}
                    >
                        Decrement
                    </button>
                </div>

                <div className="input-section">
                    <input 
                        type="number" 
                        placeholder="Enter number here" 
                        value={inputValue} 
                        onChange={handleInputChange} 
                        className="input-box"
                    />
                    <button className="btn submit" onClick={handleSubmit}>Submit</button>
                </div>

                <div className="reset-section">
                    <button className="btn reset" onClick={handleReset}>Reset</button>
                </div>
            </div>
        </div>
    );
}

export default Page;
