This guide describes how to configure the Workday integration for HackerRank Interviews.

# Prerequisites

Before you begin, ensure you meet the following requirements:

- The Workday Recruiting Module must be enabled and in scope.
- The Interview (Default Definition) business process must exist in your tenant.
  - Search for `bp: Interview` to verify it exists.
  - If it does not exist, set up and configure the Interview (Default Definition) business process using the **Create Business Process Definition (Default Definition)** task.
- Download and install Workday Studio on your computer.

# Configure Workday Studio

Configuring Workday Studio involves three steps:

1. Import the CLAR file into Workday Studio
2. Add a connection in Workday
3. Deploy the CLAR file to your Workday tenant

## Import the CLAR file into Workday Studio

1. On the Studio menu bar, select **File** > **Import**.
   - Select the CLAR file import wizard in the Workday folder.
2. Click **Browse** and select a CLAR file to import.
3. Click **Next** to display the collections and projects in the CLAR file.
4. Select the collections and projects to import from the CLAR file.
5. Edit all project name conflicts if applicable:
   - Select a project with a name conflict.
   - Click **Edit**.
   - In the **Project Name** field, rename the project.
6. Edit all collection name conflicts if applicable:
   - Select a collection with a name conflict.
   - Click **Edit**.
   - In the **Collection Name** field, rename the collection.
7. Click **Finish**.

## Add a connection in Workday

1. Select **Window** > **Preferences** > **Workday** > **Connections**.

<div class="callout-note">
If this option is not accessible, go to **Window** > **Show View** > **Cloud Explorer**. Click the icon in the upper-left corner of the Cloud Explorer panel to open Connection Details.
</div>

2. Click **Add**.
3. On the **Add Connection** window, enter values for the following fields:

| Field | Description |
|---|---|
| Name | The name of the connection. |
| URL | The URL of the connection. |
| Group | (Optional) Adds the connection to a group. |

4. In the **Credentials** section, specify the tenant and select an authentication method:
   - **Basic Auth:** Enter the **Username** and **Password** for the connection.
   - **OAuth 2.0:** Enter the **Grant Type**, **Client ID**, **Authorization Endpoint**, **Token Endpoint**, and **Access Token**.

<div class="callout-note">
To use OAuth 2.0 authorization, you must first register an API client. For more information, see the Workday Community article.
</div>

5. Click **Test Connection**. Workday Studio confirms whether it can access the connection.

<div class="callout-note">
The user must have certain permissions to deploy. Refer to the security group list in Workday Studio to confirm the user belongs to at least one security group for each section required to deploy the CLAR file to the tenant.
</div>

## Deploy the CLAR file to your Workday tenant

1. In Workday Studio, right-click the project and select **Deploy to Workday**.
2. Select the Workday environment to deploy the CLAR file to. Confirm that **Include source code in deployed CLAR** is selected.
3. Click **Next**.
4. Confirm your project appears under the **Configured** section.
5. Click **Finish**.

# Configure the Workday tenant

<div class="callout-important">
You must have access to the domain **Security: Security Configuration** to perform the steps in this section.
</div>

## Create and configure an Integration System User account

<div class="callout-note">
If you cannot access a specific task or report referenced in this guide, use the **View Security for Securable Item** report to review the domains required for that task and the associated security groups.
</div>

**A. Create Integration System Users**

1. Access the **Create Integration System User** task and configure a Workday account for the integration.
   - Name the account `HackerRank_Interview_Integration_User_Step1`.
   - Specify a password and save the credentials for future use.
   - Keep **Session Timeout Minutes** at the default value of zero to prevent session expiration.
   - Select **Do Not Allow UI Sessions**.
2. Repeat the steps above to create a second ISU named `HackerRank_Interview_Integration_User_Step2`.

**B. Create an Integration System Security Group**

1. Access the **Create Security Group** task.
2. Select **Integration System Security Group (Unconstrained)** as the type.
3. Name the group `ISSG_HackerRank_Interview_Integration`.
4. In the **Integration System User** field, select both ISUs created in step A.
5. Click **OK** to save.

**C. Edit domain security policies**

Grant the security group access to the following domains. Repeat the steps below for each domain.

| Domain |
|---|
| Interview Integrations |
| Candidate Data: Interview Schedule |
| Candidate Data: Interview Feedback Results |
| Worker Data: Public Worker Reports |
| Person Data: Work Contact Information |

For each domain:

1. Access the **View Domain** report and locate the domain.
2. From the domain's related actions, select **Domain** > **Edit Security Policy Permissions**.
3. Add the security group to **Report or Task Permissions** and **Integration Permissions**. Select **Get**, **Put**, **View**, and/or **Modify** as required.

**D. Activate pending security policy changes**

1. Access the **Activate Pending Security Policy Changes** task.
2. Enter a description in the **Comment** field.
3. Select the **Confirm** checkbox to activate your changes.

**E. Prevent password expiration for ISUs**

1. Access the **Maintain Password Rules** task.
2. Add both integration system users to the **System Users exempt from the password expiration** field.

<div class="callout-note">
Workday recommends preventing Workday passwords from expiring to avoid integration errors caused by expired passwords.
</div>

**F. Assign ISUs to the integration systems**

1. Search for `intsys: Hackerrank_Interview_Integration_Step2` and open the integration system.
2. From the integration's related actions, go to **Workday Account** > **Edit**.
3. Select `HackerRank_Interview_Integration_User_Step2`.
4. Repeat these steps to assign `HackerRank_Interview_Integration_User_Step1` to the `Hackerrank_Interview_Integration_Step1` integration system.

## Manage authentication policies for API access

1. Go to **Manage Authentication Policies**.
2. Edit the authentication policy for your current environment.
3. Click the **Plus** icon in the upper-left corner to create a new authentication ruleset.
4. Enter a **Rule Name**.
5. Under **Security Group**, select the Integration System Security Group you created.
6. Enter a value for **Authentication condition name**.
7. Under **Allowed Authentication Types**, select **User Name Password**.
8. Click **OK**.
9. Go to **Activate All Pending Authentication Policy Changes** to activate your changes.

<div class="callout-note">
If authentication policies are not configured correctly, HackerRank may be unable to make web service calls to Workday. To troubleshoot failed sign-on attempts, use the **Signons and Attempted Signons** report.
</div>

# Add HackerRank-specific fields to the integration

<div class="callout-note">
Go to the **Field Mapping** section on the Workday integration page in HackerRank to copy the following values. Each value appears in a masked field — click the copy button next to the field to copy it: Access Token, Company ID, OAuth 2.0 Client Name, Client ID, Client Secret, Scope, Authorize Endpoint URL, Token Endpoint URL.
</div>

After you save the credentials, return to the configuration page and copy the generated Access Token.

1. Search for `intsys: HackerRank_Interview_Integration_Step2` in the Workday search bar.
2. Go to **Related Actions** > **Integration System** > **Configure Integration Attributes** and add the **Access Token** from the HackerRank Workday integration page to the **Access Token** integration attribute.

<div class="callout-note">
Retrieve the Access Token last. HackerRank generates the Access Token only after you enter and save the ISU credentials in **Workday Interviews** > **Step 2**.
</div>

3. Using the related actions on the `Hackerrank_Interview_Integration_Step2` integration system, go to **Integration System** > **Configure Integration Attributes** and add the **Company ID** from HackerRank to the **Company ID** integration attribute.
4. Access the **Register External OAuth Client** task:
   - Find and select the integration system named `Hackerrank_Interview_Integration_Step1`.
   - Enter the following values from the HackerRank Workday integration page:

| Field | Source |
|---|---|
| OAuth 2.0 Client Name | HackerRank Field Mapping section |
| OAuth 2.0 Client ID | HackerRank Field Mapping section |
| OAuth 2.0 Client Secret | HackerRank Field Mapping section |
| Scope | HackerRank Field Mapping section |
| Authorize Endpoint URL | HackerRank Field Mapping section |
| Token Endpoint URL | HackerRank Field Mapping section |

<div class="callout-note">
Each value is masked on HackerRank. Click the copy button next to each field to copy the value.
</div>

   - Click **OK** to save.
5. Go to **Edit Tenant Setup - Recruiting**. From the **Web Conference Integration System** prompt, select `Hackerrank_Interview_Integration_Step1` and save.

# Build calculated fields

Use the **Create Calculated Field** task to build the following fields:

**Field 1: CFI LRV Candidate from Interview**

| Setting | Value |
|---|---|
| Function | Lookup Related Value |
| Business Object | Interview |
| Lookup Field | Job Application |
| Return Value | Candidate |

**Field 2: CFI LRV Candidate Email for Candidate from Interview**

| Setting | Value |
|---|---|
| Function | Lookup Related Value |
| Business Object | Interview |
| Lookup Field | CFI LRV Candidate from Interview |
| Return Value | Email |

**Field 3: CFI LRV Recruiter for Interview**

| Setting | Value |
|---|---|
| Function | Lookup Related Value |
| Business Object | Interview |
| Lookup Field | Job Application |
| Return Value | Recruiter |

**Field 4: CFI LRV Recruiter Email for Interview**

| Setting | Value |
|---|---|
| Function | Lookup Related Value |
| Business Object | Interview |
| Lookup Field | CFI LRV Recruiter for Interview |
| Return Value | Email - Primary Work |

# Configure the business process

<div class="callout-note">
The following setup has been tested and is recommended by Workday for this integration. Keep all steps in the order specified. If your setup includes additional steps, test the integration with your setup before proceeding.
</div>

1. Search for `bp:interview` and open **Interview (Default Definition)**.
2. From the related actions, go to **Business Process** > **Edit Definition** and click **OK**.
3. Set up the **Schedule Interview** step:
   - Click the **Plus** icon to add a new step.
   - Enter a letter for **Order** that places this step after the **Initiation** step.
   - In the **Type** column, select **Action**.
   - In the **Specify** column, select **Schedule Interview**.
   - In the **Group** column, select the security group that handles this step.
   - (Optional) Populate the **Due Date** column.
4. Set up the **Integration** step:
   - Click the **Plus** icon to add a new step.
   - Enter a letter for **Order** that places this step after the Schedule Interview step.
   - In the **Type** column, select **Integration** and click **OK**.
   - Hover over the magnifying glass for the Integration step and click **Related Actions**. Go to **Business Process** > **Maintain Redirect** and click **OK**. Select the **Move to Next Step** and **Rerun Integration** checkboxes, and select the allowed security groups for the redirect.
   - Click **Configure** for the step you created.
   - Select `Hackerrank_Interview_Integration_Step2` and click **OK**.
5. Set up the **Manage Interview Feedback** step:
   - Click the **Plus** icon to add a new step.
   - Enter a letter for **Order** that places this step after the Integration step.
   - In the **Type** column, select **Shared Participation**.
   - In the **Specify** column, select **Manage Interview Feedback**.
   - In the **Group** column, select the appropriate security group(s).
6. Set up the **Make Interview Decision** step:
   - Click the **Plus** icon to add a new step.
   - Enter a letter for **Order** that places this step after the Manage Interview Feedback step.
   - In the **Type** column, select **Action**.
   - In the **Specify** column, select **Make Interview Decision**.
   - In the **Group** column, select the appropriate security group(s).
   - (Optional) Populate the **Due Date** column.
   - Click **OK** to save.
   - Hover over the magnifying glass for the **Make Interview Decision** step and click **Related Actions**. Go to **Business Process** > **Set** and set this step as **Completion**. Click **OK**.

# Configure the HackerRank settings page

1. Enter the username of one of the integration system users you created.
2. Enter the corresponding integration system user password.
3. In the **Recruiting Public Web Services Endpoint** field, enter the endpoint URL:
   - In your Workday tenant, search for the **Public Web Services** report.
   - Go to the **Recruiting (Public) Web Service**.
   - From the related actions, go to **Web Service** > **View WSDL**.
   - Search for `soapbind:address` in the WSDL to find the endpoint URL.
4. Enter the Interview Rating IDs from Workday that map to **Pass** and **Fail** in HackerRank.
5. Click **Save**.

<div class="callout-note">
HackerRank generates the Access Token after you complete step 2. Copy the generated token and add it to the Access Token integration attribute in Workday.
</div>

<div class="callout-note">
Contact HackerRank Support in the following cases: the configuration page is empty for your account; the Access Token does not appear after you complete step 2; you are moving to a different Workday tenant.
</div>

# Glossary

**CLAR file:** A Workday Studio archive file used to package and deploy integration projects to a Workday tenant.

**ISU (Integration System User):** A dedicated Workday user account created to run integrations; cannot sign in through the Workday UI.

**ISSG (Integration System Security Group):** A security group of type Unconstrained that grants ISUs access to the domains required by an integration.

**OAuth 2.0:** An authorization framework that allows third-party applications to obtain access to a service without exposing user credentials.

**WSDL:** An XML-based file that describes the interface of a web service, including available endpoints.

# Related Articles

- Workday integration overview
- HackerRank Interviews overview
- Troubleshooting Workday – HackerRank integration
