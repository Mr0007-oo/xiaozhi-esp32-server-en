# Alibaba Cloud SMS Integration Guide

Sign in to the Alibaba Cloud console and open the “SMS Service” page: https://dysms.console.aliyun.com/overview

## Step 1: Add a Signature
![Step](images/alisms/sms-01.png)
![Step](images/alisms/sms-02.png)

These steps create a signature. Enter it in the control panel parameter `aliyun.sms.sign_name`.

## Step 2: Add a Template
![Step](images/alisms/sms-11.png)

These steps provide a template code. Enter it in the control panel parameter `aliyun.sms.sms_code_template_code`.

Note: It can take seven business days for the signature to be registered with the carrier. SMS messages can be sent only after registration succeeds.

Note: It can take seven business days for the signature to be registered with the carrier. SMS messages can be sent only after registration succeeds.

Note: It can take seven business days for the signature to be registered with the carrier. SMS messages can be sent only after registration succeeds.

Wait for registration to succeed before continuing.

## Step 3: Create an SMS Account and Grant Permissions

Sign in to the Alibaba Cloud console and open “Access Control”: https://ram.console.aliyun.com/overview?activeTab=overview

![Step](images/alisms/sms-21.png)
![Step](images/alisms/sms-22.png)
![Step](images/alisms/sms-23.png)
![Step](images/alisms/sms-24.png)
![Step](images/alisms/sms-25.png)

These steps provide an `access_key_id` and `access_key_secret`. Enter them in the control panel parameters `aliyun.sms.access_key_id` and `aliyun.sms.access_key_secret`.
## Step 4: Enable Mobile Registration

1. After entering all the information above, you should see the result shown here. If not, you may have missed a step.

![Step](images/alisms/sms-31.png)

2. Allow non-administrator users to register by setting `server.allow_user_register` to `true`.

3. Enable mobile registration by setting `server.enable_mobile_register` to `true`.
![Step](images/alisms/sms-32.png)