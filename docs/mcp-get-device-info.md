# How to Get Device Information with an MCP Method

This guide explains how to use an MCP method to retrieve device information.

Step 1: Customize your `agent-base-prompt.txt` file.

Copy the contents of `agent-base-prompt.txt` from the `xiaozhi-server` directory into your `data` directory, and rename the copy to `.agent-base-prompt.txt`.

Step 2: Edit `data/.agent-base-prompt.txt`. Find the `<context>` tag and add the following:
```
- **Device ID:** {{device_id}}
```

After adding it, the `<context>` section in `data/.agent-base-prompt.txt` should look similar to this:
```
<context>
[Important! The following information is provided in real time. Do not call a tool to retrieve it; use it directly:]
- **Device ID:** {{device_id}}
- **Current time:** {{current_time}}
- **Today's date:** {{today_date}} ({{today_weekday}})
- **Today's lunar date:** {{lunar_date}}
- **User's city:** {{local_address}}
- **Local weather for the next 7 days:** {{weather_info}}
</context>
```

Step 3: Edit `data/.config.yaml`. Find the `agent-base-prompt` setting. Before the change, it should look like this:
```
prompt_template: agent-base-prompt.txt
```
Change it to:
```
prompt_template: data/.agent-base-prompt.txt
```

Step 4: Restart the `xiaozhi-server` service.

Step 5: Add a parameter to your MCP method named `device_id`, with type `string` and description `Device ID`.

Step 6: Wake Xiaozhi again and ask it to call the MCP method. Check whether the method can retrieve the `Device ID`.
