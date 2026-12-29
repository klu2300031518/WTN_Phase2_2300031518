import React, { useEffect, useState, useRef } from "react";
export function withLogger(View) {
  return function Logged(props) {
    useEffect(() => {
      console.log("Loaded", View.name);
    }, []);
    return <View {...props} />;
  };
}
class Lifecycle extends React.Component {
  componentDidMount() {
    console.log("Class mounted");
  }
  componentDidUpdate() {
    console.log("Class updated");
  }
  componentWillUnmount() {
    console.log("Class removed");
  }
  render() {
    return <span>{this.props.value}</span>;
  }
}
function Counter({ render }) {
  const [value, set] = useState(0);
  useEffect(() => {
    console.log("Effect", value);
    return () => console.log("Cleanup", value);
  }, [value]);
  return render(value, () => set(value + 1));
}
export function Labs() {
  const input = useRef(),
    [result, set] = useState("");
  function calculate(e) {
    e.preventDefault();
    const values = input.current.value.split(",").map((x) => x.trim());
    if (values.some((x) => !x || !Number.isFinite(+x) || +x < 0 || +x > 100)) {
      input.current.focus();
      return set("Use scores from 0 to 100.");
    }
    const total = values.reduce((n, x) => n + Number(x), 0),
      avg = total / values.length;
    set(
      "Total " +
        total +
        " · Average " +
        avg.toFixed(2) +
        " · " +
        (avg >= 40 ? "Pass" : "Fail"),
    );
  }
  return (
    <div className="panel pad">
      <h2>Marks calculator</h2>
      <form onSubmit={calculate}>
        <label>
          Scores separated by commas
          <input defaultValue="87, 93, 72" ref={input} />
        </label>
        <button>Calculate</button>
      </form>
      <p>{result}</p>
      <h2>Lifecycle counter</h2>
      <p>Open the console to compare class and effect logs.</p>
      <Counter
        render={(value, increment) => (
          <button onClick={increment}>
            Increment · <Lifecycle value={value} />
          </button>
        )}
      />
    </div>
  );
}
