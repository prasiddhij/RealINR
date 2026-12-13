# Data and methodology

## Exchange-rate data

REALINR uses the public Frankfurter API for latest and historical reference-rate observations. Where configured, the empirical validation workflow can use a FRED USD/INR series as a fallback data source.

Reference rates are not guaranteed to match the rate offered by a bank, payment provider or foreign-exchange intermediary. Retrieval timestamps and source provenance matter when interpreting a result.

## Fallback data

Static fallback values are demonstration estimates used when a live request is unavailable. The interface should label fallback values and must not present them as live market observations.

## Provider assumptions

Default provider markups, flat fees and bank deductions are illustrative and unverified. Actual pricing may depend on corridor, currency, account type, plan, transaction size and date.

Before treating a provider fee as current, obtain dated evidence from the provider's official documentation or account-specific quote. Record the URL, review date, currency, corridor, plan and fee basis in the provider evidence register.

## Calculation sequence

The documented prototype payout flow is:

1. Subtract the configured flat fee in source-currency units.
2. Apply the assumed percentage markup to the reference rate.
3. Calculate gross INR.
4. Apply the configured indicative GST arithmetic.
5. Subtract any configured INR deduction.
6. Clamp the estimated net payout at zero and compare scenarios.

The result depends on the rate and assumptions supplied. A precise calculation does not make unverified inputs accurate.

## GST and invoice qualifications

The GST model is a configurable arithmetic scenario. It does not establish the legally correct treatment of a transaction. Consult an appropriately qualified tax professional for actual compliance decisions.

Invoice drafts require review and completion of supplier, recipient, tax and payment details before use.
