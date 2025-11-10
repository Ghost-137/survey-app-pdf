import React from 'react';
import './App.css';
import SurveyComponent from './components/SurveyComponent';

const App: React.FC = () => {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Survey Application (Group Project)</h1>
        <p>Welcome to our customer feedback survey</p>
      </header>
      
      <main className="App-main">
        <SurveyComponent />
      </main>
      
      <footer className="App-footer">
        <p>&copy; 2025 Survey App. Built with SurveyJS and React. This project are developed by Imran, Mahidur, Afzal, Mehedi, Samsuzzoha. This project is a group project built for LAB university of Applied Sciences </p>
      </footer>
    </div>
  );
};

export default App;
