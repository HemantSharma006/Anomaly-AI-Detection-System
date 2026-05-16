from flask import Flask, request, jsonify, send_file
from flask_cors import CORS

import pandas as pd

from sklearn.ensemble import IsolationForest

app = Flask(__name__)
CORS(app)

latest_anomalies = pd.DataFrame()

@app.route("/")
def home():
    return "Flask Backend Running"


@app.route("/upload", methods=["POST"])
def upload_file():

    global latest_anomalies

    if "file" not in request.files:
        return jsonify({
            "error": "No file uploaded"
        }), 400

    file = request.files["file"]

    try:

        # Read CSV
        df = pd.read_csv(file)

        # Keep numeric columns only
        numeric_df = df.select_dtypes(include=["number"])

        # Validation
        if numeric_df.empty:
            return jsonify({
                "error": "Dataset must contain numeric columns"
            }), 400

        # Isolation Forest ML Model
        model = IsolationForest(
            contamination=0.08,
            random_state=42
        )

        predictions = model.fit_predict(numeric_df)

        # Add prediction column
        df["Prediction"] = predictions

        # Extract anomalies
        anomalies_df = df[df["Prediction"] == -1]

        latest_anomalies = anomalies_df

        anomaly_count = len(anomalies_df)

        total_records = len(df)

        anomaly_percentage = round(
            (anomaly_count / total_records) * 100,
            2
        )

        accuracy = round(
            100 - anomaly_percentage,
            2
        )

        # Table rows
        anomaly_rows = anomalies_df.head(10).to_dict(
            orient="records"
        )

        # Dynamic line chart
        chart_data = []

        chunk_size = max(1, total_records // 6)

        for i in range(6):

            start = i * chunk_size
            end = start + chunk_size

            chunk = df.iloc[start:end]

            chunk_anomalies = len(
                chunk[chunk["Prediction"] == -1]
            )

            chart_data.append({
                "name": f"Batch {i+1}",
                "anomalies": chunk_anomalies
            })

        # Pie chart
        pie_data = [
            {
                "name": "Normal",
                "value": total_records - anomaly_count
            },
            {
                "name": "Anomalies",
                "value": anomaly_count
            }
        ]

        # Universal AI Insights
        highest_value = numeric_df.max().max()

        average_value = round(
            numeric_df.mean().mean(),
            2
        )

        highest_risk_row = anomalies_df.iloc[0]

        ai_summary = (
            f"AI detected {anomaly_count} anomalies "
            f"across {total_records} records."
        )

        insights = {
            "highest_amount": float(highest_value),
            "average_risk": average_value,
            "highest_risk_transaction":
                str(highest_risk_row.iloc[0]),
            "summary": ai_summary
        }

        return jsonify({
            "total_records": total_records,
            "anomalies": anomaly_count,
            "accuracy": accuracy,
            "anomaly_rows": anomaly_rows,
            "chart_data": chart_data,
            "pie_data": pie_data,
            "insights": insights
        })

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500


@app.route("/download-report")
def download_report():

    global latest_anomalies

    if latest_anomalies.empty:
        return jsonify({
            "error": "No anomaly report available"
        }), 400

    report_path = "anomaly_report.csv"

    latest_anomalies.to_csv(
        report_path,
        index=False
    )

    return send_file(
        report_path,
        as_attachment=True
    )


if __name__ == "__main__":
    app.run(debug=True)