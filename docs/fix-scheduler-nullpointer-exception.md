# Fix: Scheduler NullPointerException - Adapters are Null

## 🔴 Problem

All schedulers are failing with:
```
NullPointerException: Cannot invoke "EventAdapter.getEvents()" because "this.eventAdapter" is null
```

**This means:** The adapters aren't being injected into the schedulers.

---

## 🔍 Root Cause

The adapters are likely:
1. **Conditionally enabled** - Require specific properties to be set
2. **Not being created as beans** - Missing configuration
3. **Missing dependencies** - Can't be instantiated

---

## ✅ Solution: Check Adapter Configuration

### Step 1: Find Adapter Configuration

The adapters are probably conditionally enabled. Check for:

```kotlin
@ConditionalOnProperty(name = ["some.property"], havingValue = "true")
class EventAdapter { ... }
```

### Step 2: Check Required Properties

Look for properties like:
- `orion.adapter.enabled=true`
- `hypertegrity.enabled=true`
- Or similar adapter-specific properties

### Step 3: Enable Adapters

Add the required properties to `application-local.properties`:

```properties
# Enable adapters (example - check actual property names)
orion.adapter.enabled=true
hypertegrity.enabled=true
```

---

## 🔧 Quick Fix: Check Adapter Classes

### Find Adapter Configuration:

```powershell
# Search for adapter classes
Select-String -Path "urbo-cms/backend/urbo-core/src/main/kotlin/**/*.kt" -Pattern "@ConditionalOnProperty.*Adapter|class.*Adapter" -Recursive
```

### Check What Properties They Need:

Look for `@ConditionalOnProperty` annotations on adapter classes.

---

## 📋 Common Adapter Properties

Based on the codebase structure, adapters might need:

```properties
# Orion/Hypertegrity adapter configuration
orion.api.url=http://localhost:8000/orion/v2/entities?options=keyValues
orion.api.auth-token.url=http://localhost:8090/realms/swcode/protocol/openid-connect/token
orion.clientId=api-access
orion.username=orion
orion.password=orion
orion.secret=3YZ0rZkIxZdxcZdOnYCV4lFv82sGnLAF

# Adapter enable flags (if they exist)
orion.adapter.enabled=true
hypertegrity.enabled=true
```

---

## 🎯 Immediate Workaround

### Option 1: Disable Schedulers Temporarily

If you don't need schedulers right now:

```properties
urbo.scheduler.event.enabled=false
urbo.scheduler.news.enabled=false
urbo.scheduler.poi.enabled=false
urbo.scheduler.parking.enabled=false
urbo.scheduler.waste-collection.enabled=false
urbo.scheduler.citizen-service.enabled=false
```

### Option 2: Find and Fix Adapter Configuration

1. Search for adapter classes
2. Check their `@ConditionalOnProperty` requirements
3. Add missing properties to `application-local.properties`
4. Restart backend

---

## 🔍 Debug Steps

### Step 1: Find Adapter Classes

```powershell
# Find all adapter classes
Get-ChildItem -Path "urbo-cms/backend/urbo-core/src/main/kotlin" -Recurse -Filter "*Adapter.kt" | Select-Object FullName
```

### Step 2: Check Their Annotations

Look for:
- `@Component` or `@Service`
- `@ConditionalOnProperty`
- Constructor parameters

### Step 3: Check What's Missing

The adapters might need:
- Feign clients configured
- HTTP clients configured
- Specific properties set

---

## 💡 Most Likely Issue

The adapters are probably using **Feign clients** or **HTTP clients** that need to be configured. Check if there are:

1. **Feign client interfaces** that need `@EnableFeignClients`
2. **HTTP client beans** that need to be created
3. **Configuration classes** that need to be enabled

---

## 🚀 Next Steps

1. **Search for adapter classes** to see their requirements
2. **Check for `@ConditionalOnProperty`** annotations
3. **Add missing properties** to `application-local.properties`
4. **Restart backend**

Let me search for the adapter classes to see what's needed!
