// Import React and its hooks for managing state and side effects
// useState for managing survey, loading error etc. 
import React, { useState, useEffect } from 'react';

// Import the Survey UI component from SurveyJS. This is what displays the
// survey questions and handles interaction
import { Survey } from 'survey-react-ui';

// Import default SurveyJS core styles. SO we don't need to write our own css styling.
// By default it has proper layout and design
import "survey-core/survey-core.css";

// Import the Survey model class that defines the survey structure, logic, data and behavior
import { Model } from 'survey-core';

// Import a predefined SurveyJS theme. SurveyJS provides lot of themes , we can use any themes as we want
import { LayeredDarkPanelless } from "survey-core/themes";

// Import PDF generation tools from SurveyJS. 
// IDocOptions is an interface for diferent pdf document options. like in this project we set our font size using this
// SurveyPDF is class that converts the survey and answers into downloadable file. It's prebuilt.
import { IDocOptions, SurveyPDF } from "survey-pdf";

// Define the structure of survey JSON data 
// This defines the structure of the survey data we expect to receive from the JSON file. It ensures TypeScript knows what fields exist inside the JSON.

interface SurveyData {
  title: string;
  description: string;
  pages: any[];
  showQuestionNumbers: string;
  showProgressBar: string;
  completedHtml: string;
}

// Define PDF document settings such as font size
const pdfDocOptions: IDocOptions = {
  fontSize: 12,
};

// Function to generate and save a PDF version of the survey
const savePdf = (surveyData: any, surveyJson: any) => {
  // Create a new PDF survey using the survey structure and options
  const surveyPdf = new SurveyPDF(surveyJson, pdfDocOptions);

  // Assign the user's answers to the PDF
  surveyPdf.data = surveyData;

  // Auto Save (download) the PDF file
  surveyPdf.save();
};

// Main React functional component
export default function SurveyComponent() {
  // Define state variables for survey model, loading status, error handling, etc.
  const [survey, setSurvey] = useState<Model | null>(null); // The survey model object from SurveyJS Library
  const [loading, setLoading] = useState<boolean>(true); // Loading indicator. It shows a spinner while fetching data
  const [error, setError] = useState<string | null>(null); // Error message, if it fails to fetch the data
  const [currentPage, setCurrentPage] = useState<number>(0); // Current page number. It tracks which page the user is on
  const [totalPages, setTotalPages] = useState<number>(0); // Total number of pages of the survey. 

  // It loads survey data asynchronously.
  useEffect(() => {

    // Define an asynchronous function to load survey JSON data
    const loadSurveyData = async () => {
      try {
        // Start loading state before fetching the data. It will show a loading screen. 
        setLoading(true);

        // Fetch survey JSON data from a local or remote file.
        // In phase 1 we are storing json data on public folder.
        // But in phase 2 and 3 we will store it on mysql. 

        const response = await fetch('/data/survey-data.json');

        // If response is not OK , throw an error. 
        if (!response.ok) {
          throw new Error(`HTTP error while fetching Data. status: ${response.status}`);
        }

        // Convert the JSON response to a JavaScript object
        const surveyData: SurveyData = await response.json();

        // Create a SurveyJS model instance using the fetched JSON. 
        // As we are using SurveyJS Library, so we need to create an instance of surveyjs model 
        const surveyModel = new Model(surveyData);

        // Apply a predefined theme to the survey. we can use other themes as well
        // SurveyJS library provides so many predefined themes, also we can use our custom themes. 
        surveyModel.applyTheme(LayeredDarkPanelless);

        // Store the total number of pages to show progress
        setTotalPages(surveyData.pages.length);

        // Add a custom navigation item to export survey as PDF
        surveyModel.addNavigationItem({
          id: "pdf-export", // Unique ID for button
          title: "Save as PDF", // Button text
          action: () => savePdf(surveyModel.data, surveyData), // When clicked, it calls the savePdf() function to export answers.
        });

        // Add an event listener to detect when the page changes
        // Each time the user changes a page, it updates the currentPage state.
        surveyModel.onCurrentPageChanged.add((sender: Model) => {
          // Update current page number state
          setCurrentPage(sender.currentPageNo);
        });

        // Save the configured model to state
        setSurvey(surveyModel);
        
      } catch (err) {
        // Catch and display any error that occurs during data loading
        setError(err instanceof Error ? err.message : 'Failed to load survey');
        console.error('Error loading survey:', err); // For debugging . We need to see what is wrong. 
      } finally {
        // End loading state regardless of success or failure
        setLoading(false);
      }
    };

    // Calls the async function immediately
    loadSurveyData();
  }, []);

  // If still loading, show a spinner and message.
  // This is only if there is some problems to fetch the json file then it will show a loading spinner. 
  
  if (loading) {
    // We write our own css for the survey-loading and loading-spinner. 
    return (
      <div className="survey-loading"> 
        <div className="loading-spinner"></div>
        <h2>Loading Assessment...</h2>
        <p>Please wait while we prepare your maturity level assessment.</p>
      </div>
    );
  }

  // If there was an error, show the error message and retry button
  // The fetching can be hampered by anything like path problem , network problem. 
  //  We also write our own css for the survey-error
  if (error) {
    return (
      <div className="survey-error">
        <h2>Error Loading Assessment</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="retry-button">
          Try Again
        </button>
      </div>
    );
  }

  // If survey data failed to load completely
  if (!survey) {
    return (
      <div className="survey-error">
        <h2>Assessment Not Available</h2>
        <p>Unable to load assessment data.</p>
      </div>
    );
  }

  // Render the actual webpage, the form itself has it's own css and html
  // Because we are using SurveyJS library and it has survey-core/survey-core.css
  // So we don't need to write the forms css part but code the other webpage part like 
  // the header and footer. 
  return (
    <div className="survey-container">
      
      {/* Header section showing page indicator and maturity scale */}
      <div className="survey-header">
        <div className="page-indicator">
          {/* Display current page and total pages */}
          Page {currentPage + 1} of {totalPages}
        </div>

        {/* Maturity level legend. It will show what the minimum and maximum number means*/}
        <div className="maturity-scale">
          <h4>Maturity Scale:</h4>
          <div className="scale-items">
            <span className="scale-item">1 = Not Started</span>
            <span className="scale-item">2 = Initial</span>
            <span className="scale-item">3 = Developing</span>
            <span className="scale-item">4 = Advanced</span>
            <span className="scale-item">5 = Optimized</span>
          </div>
        </div>
      </div>

      {/* The main survey component that renders questions and handles answers. We got this from SurveyJs Library*/}
      <Survey model={survey} />

      {/* Footer section with helpful instructions */}
      <div className="survey-help">
        <p>
          <strong>Instructions:</strong> There are multiple types of Questions in this survey. So please 
          notice and then submit your form. 
        </p>
      </div>
    </div>
  );
}
