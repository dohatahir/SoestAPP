# Fix: Adapter NullPointerException - Solution

## 🔴 Problem

All schedulers failing with:
```
NullPointerException: Cannot invoke "EventAdapter.getEvents()" because "this.eventAdapter" is null
```

**Root Cause:** The adapters from `urbo-hypertegrity-adapter` module aren't being created as beans.

---

## 🔍 Analysis

### The Architecture:

1. **Schedulers** (in `urbo-core`) need **Adapters**
2. **Adapters** (in `urbo-hypertegrity-adapter`) are `@Component` classes
3. **Adapters** depend on **Clients** (EventClient, NewsClient, etc.)
4. **Clients** (in `urbo-hypertegrity`) are `@Component` classes
5. **Clients** depend on **Feign APIs** (EventApi, NewsApi, etc.)
6. **Feign APIs** need `@EnableFeignClients` to work

### The Issue:

The adapters should be auto-detected by Spring's component scanning, but they're not being created. This suggests:

1. **Component scan not finding adapters** - Wrong package scan
2. **Feign clients not being created** - Feign not enabled or wrong package
3. **Missing dependencies** - EventClient can't be created

---

## ✅ Solution: Check Component Scanning

### Step 1: Verify Component Scan

**File:** `urbo-app/src/main/kotlin/io/swcode/urbo/cms/app/UrboCmsApplication.kt`

Current:
```kotlin
@ComponentScan(basePackages = ["io.swcode.urbo.cms", "io.swcode.urbo.web"])
```

**Check if it includes:**
- `io.swcode.urbo.cms.adapter` (where adapters are)
- `de.hypertegrity.orion.client` (where clients are)

### Step 2: Verify Feign Clients

**File:** `urbo-hypertegrity/src/main/kotlin/de/hypertegrity/orion/HypertegrityConfig.kt`

Has:
```kotlin
@EnableFeignClients
```

**But needs to scan the right package!**

Should be:
```kotlin
@EnableFeignClients(basePackages = ["de.hypertegrity.orion.client"])
```

Or the Feign interfaces need to be in a scanned package.

---

## 🔧 Quick Fix Options

### Option 1: Add Package to Component Scan

**File:** `urbo-app/src/main/kotlin/io/swcode/urbo/cms/app/UrboCmsApplication.kt`

Change:
```kotlin
@ComponentScan(basePackages = [
    "io.swcode.urbo.cms", 
    "io.swcode.urbo.web",
    "io.swcode.urbo.cms.adapter",  // Add this
    "de.hypertegrity.orion.client"  // Add this
])
```

### Option 2: Fix Feign Client Scanning

**File:** `urbo-hypertegrity/src/main/kotlin/de/hypertegrity/orion/HypertegrityConfig.kt`

Change:
```kotlin
@EnableFeignClients(basePackages = ["de.hypertegrity.orion.client"])
```

### Option 3: Check if Module is Included

Verify `urbo-hypertegrity-adapter` is in the build:

**File:** `urbo-app/build.gradle.kts`

Should have:
```kotlin
implementation(project(":urbo-hypertegrity-adapter"))
```

---

## 🧪 Test After Fixing

1. **Restart backend**
2. **Check logs for:**
   - No NullPointerException errors
   - "Creating HypertegrityEventAdapter" or similar
   - Scheduler running successfully

3. **Check database:**
   ```powershell
   docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM event;"
   ```

---

## 📋 Most Likely Fix

**The `@EnableFeignClients` needs to specify the package!**

Change `HypertegrityConfig.kt`:
```kotlin
@EnableFeignClients(basePackages = ["de.hypertegrity.orion.client"])
```

This will enable Feign to find and create the Feign client interfaces (EventApi, NewsApi, etc.), which will allow EventClient/NewsClient to be created, which will allow the adapters to be created!

---

Let me check the actual HypertegrityConfig file to see if it needs the basePackages parameter!
