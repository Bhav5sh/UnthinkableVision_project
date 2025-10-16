# Visual Product Matcher

This project is a web application that helps users find visually similar products based on uploaded images.

## Approach

The application is divided into two main components: a frontend and a backend.

### Backend

The backend is a Python Flask application that exposes a single API endpoint: `/api/search`. This endpoint accepts an image file (or an image URL) and returns a list of the 5 most visually similar products from a predefined product database.

The visual similarity is determined using a pre-trained ResNet50 model. Here's how it works:

1.  **Feature Extraction:** For each product in the database, the ResNet50 model is used to extract a feature vector from its image. These feature vectors are pre-computed and stored in a NumPy file (`features.npy`).
2.  **Similarity Calculation:** When a user uploads an image, the backend extracts its feature vector using the same ResNet50 model. It then calculates the cosine similarity between the uploaded image's feature vector and all the pre-computed feature vectors in the database.
3.  **Results:** The backend returns a list of the top 5 products with the highest cosine similarity scores.

### Frontend

The frontend is a simple HTML, CSS, and JavaScript application. It provides a user interface for uploading an image (either by file selection or by URL) and displays the results returned by the backend.

The frontend is responsive and should work on mobile devices.

## How to Run

1.  **Backend:**
    - Navigate to the `backend` directory.
    - Create a virtual environment: `python3 -m venv venv`
    - Activate the virtual environment: `source venv/bin/activate`
    - Install the dependencies: `pip install -r requirements.txt`
    - Run the Flask application: `python app.py`

2.  **Frontend:**
    - Open the `frontend/index.html` file in your web browser.

## Deployment

The application can be deployed to any hosting service that supports Python and Node.js. The backend would be deployed as a web service, and the frontend would be served as a static site.