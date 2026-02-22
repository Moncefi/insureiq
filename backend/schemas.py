"""Pydantic schemas for API request/response validation."""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


class CustomerInput(BaseModel):
    """Input schema matching dataset columns. All fields have sensible defaults."""
    # Demographics
    Adult_Dependents: int = Field(0, ge=0, le=10, description="Number of adult dependents")
    Child_Dependents: int = Field(0, ge=0, le=10, description="Number of child dependents")
    Infant_Dependents: int = Field(0, ge=0, le=10, description="Number of infant dependents")
    Estimated_Annual_Income: float = Field(30000, ge=0, le=500000, description="Estimated yearly income")
    Employment_Status: str = Field("Employed_FullTime", description="Employment status")
    Region_Code: str = Field("REG_001", description="Region code")

    # History & Risk
    Existing_Policyholder: int = Field(0, ge=0, le=1)
    Previous_Claims_Filed: int = Field(0, ge=0, le=50)
    Years_Without_Claims: int = Field(0, ge=0, le=30)
    Previous_Policy_Duration_Months: int = Field(0, ge=0, le=600)
    Policy_Cancelled_Post_Purchase: int = Field(0, ge=0, le=1)

    # Policy Preferences
    Deductible_Tier: str = Field("Tier_2_Mid_Ded")
    Payment_Schedule: str = Field("Monthly_EFT")
    Vehicles_on_Policy: int = Field(0, ge=0, le=20)
    Custom_Riders_Requested: int = Field(0, ge=0, le=20)
    Grace_Period_Extensions: int = Field(0, ge=0, le=20)

    # Sales & Underwriting
    Days_Since_Quote: int = Field(10, ge=0, le=365)
    Underwriting_Processing_Days: int = Field(5, ge=0, le=365)
    Policy_Amendments_Count: int = Field(0, ge=0, le=50)
    Acquisition_Channel: str = Field("Direct_Website")
    Broker_Agency_Type: str = Field("Urban_Boutique")
    Broker_ID: Optional[str] = None
    Employer_ID: Optional[str] = None

    # Timeline
    Policy_Start_Year: int = Field(2025, ge=2010, le=2030)
    Policy_Start_Month: str = Field("January")
    Policy_Start_Week: int = Field(1, ge=1, le=53)
    Policy_Start_Day: int = Field(15, ge=1, le=31)

    class Config:
        json_schema_extra = {
            "example": {
                "Adult_Dependents": 1,
                "Child_Dependents": 2,
                "Infant_Dependents": 0,
                "Estimated_Annual_Income": 55000,
                "Employment_Status": "Employed_FullTime",
                "Region_Code": "REG_042",
                "Existing_Policyholder": 1,
                "Previous_Claims_Filed": 1,
                "Years_Without_Claims": 3,
                "Previous_Policy_Duration_Months": 24,
                "Policy_Cancelled_Post_Purchase": 0,
                "Deductible_Tier": "Tier_2_Mid_Ded",
                "Payment_Schedule": "Monthly_EFT",
                "Vehicles_on_Policy": 1,
                "Custom_Riders_Requested": 0,
                "Grace_Period_Extensions": 0,
                "Days_Since_Quote": 7,
                "Underwriting_Processing_Days": 3,
                "Policy_Amendments_Count": 0,
                "Acquisition_Channel": "Local_Broker",
                "Broker_Agency_Type": "National_Corporate",
                "Broker_ID": "BRK_123",
                "Employer_ID": "EMP_456",
                "Policy_Start_Year": 2025,
                "Policy_Start_Month": "March",
                "Policy_Start_Week": 12,
                "Policy_Start_Day": 20,
            }
        }


class BundlePrediction(BaseModel):
    bundle_id: int
    bundle_name: str
    probability: float


class CustomerProfile(BaseModel):
    family_size: float
    income_level: float
    risk_history: float
    policy_maturity: float
    coverage_complexity: float


class PredictionResponse(BaseModel):
    predicted_bundle: int
    predicted_name: str
    confidence: float
    top_predictions: List[BundlePrediction]
    all_probabilities: List[BundlePrediction]
    customer_profile: CustomerProfile


class FeatureContribution(BaseModel):
    feature: str
    contribution: float
    value: float


class ExplanationResponse(BaseModel):
    predicted_bundle: int
    predicted_name: str
    confidence: float
    top_contributors: List[FeatureContribution]


class AnalyticsClassDist(BaseModel):
    bundle_id: int
    bundle_name: str
    count: int


class AnalyticsFeatureImp(BaseModel):
    feature: str
    importance: float


class AnalyticsF1(BaseModel):
    bundle_id: int
    bundle_name: str
    f1: float


class AnalyticsResponse(BaseModel):
    model_type: str
    n_features: int
    n_trees: int
    cv_macro_f1: float
    class_distribution: List[AnalyticsClassDist]
    feature_importance: List[AnalyticsFeatureImp]
    per_class_f1: List[AnalyticsF1]
