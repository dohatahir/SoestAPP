# Backend Crash Fix: ERR_EMPTY_RESPONSE Resolution

## Root Cause Analysis

### Primary Issue: Missing Transaction Management
**Location**: `UserService.getUser()` and `DefaultUserContextService.getUserContext()`

**Problem**: 
- `UserService` methods lacked `@Transactional` annotations
- When `/v1/me` endpoint was called, the Hibernate session could close before DTO mapping completed
- Accessing `user.roles` or `user.getPermissions()` after session closure caused `LazyInitializationException`
- This exception occurred in the security filter chain, before proper exception handling could catch it
- Result: Connection closed without HTTP response → `ERR_EMPTY_RESPONSE`

**Why ERR_EMPTY_RESPONSE instead of HTTP 500**:
- Exception occurred in Spring Security filter chain (before controller)
- Filter chain exceptions that aren't properly handled can cause the connection to close abruptly
- No HTTP status code is sent because the response writing fails
- Browser interprets this as `ERR_EMPTY_RESPONSE` (status: 0)

### Secondary Issues

1. **JWT Decoder Network Failure Handling**
   - `JWKSet.load(URL(...))` in `JwtDecoderConfiguration` could block or fail
   - Network failures weren't handled gracefully
   - Could cause startup failures or runtime exceptions

2. **Missing Exception Handling in Security Filter**
   - JWT decoding exceptions weren't explicitly handled
   - Could cause connection closure instead of proper HTTP 401

3. **Potential Serialization Issues**
   - User entity could be accidentally serialized by Jackson
   - No protection against circular references

## Exact Root Cause

**Class**: `io.swcode.urbo.user.management.domain.user.UserService`
**Method**: `getUser(UUID id)`
**Line**: 24-29

**Exception Chain**:
1. Request arrives at `/v1/me`
2. `DefaultUserContextService.getUserContext()` called
3. `UserService.getUser()` called (no transaction)
4. Hibernate session closes after repository call
5. `UserResponseDto.fromDomain(user)` accesses `user.roles.map { it.name }`
6. `LazyInitializationException` thrown (session closed)
7. Exception propagates through security filter chain
8. Connection closed without HTTP response
9. Frontend receives `ERR_EMPTY_RESPONSE`

## Fixes Applied

### 1. Added Transaction Management
**Files Modified**:
- `urbo-user-management/src/main/kotlin/io/swcode/urbo/user/management/domain/user/UserService.kt`
- `urbo-user-management/src/main/kotlin/io/swcode/urbo/user/management/domain/user/userContext/DefaultUserContextService.kt`

**Changes**:
```kotlin
@Transactional(readOnly = true)
fun getUser(id: UUID): User { ... }

@Transactional(readOnly = true)
fun getUsers(): List<User> { ... }

@Transactional
fun createUser(userCreateDto: UserCreateDto): User { ... }

@Transactional
fun updateUser(userId: UUID, userUpdateDto: UserUpdateDto): User { ... }

@Transactional
fun deleteUser(userId: UUID) { ... }

@Transactional
fun resetPassword(id: UUID) { ... }
```

**In DefaultUserContextService**:
```kotlin
@Transactional(readOnly = true)
override fun findUserContext(): UserContext? { ... }

@Transactional(readOnly = true)
fun getUserContext(): UserContext { ... }
```

### 2. Improved JWT Decoder Error Handling
**File Modified**: `urbo-web/src/main/kotlin/io/swcode/urbo/web/security/JwtDecoderConfiguration.kt`

**Changes**:
- Added try-catch for network failures (ConnectException, SocketTimeoutException, UnknownHostException)
- Added logging for debugging
- Made JWKS URI configurable via `app.keycloak.jwks-uri` property
- Wrapped JWT decoding in try-catch to handle exceptions gracefully

### 3. Added Exception Handling in Security Configuration
**File Modified**: `urbo-web/src/main/kotlin/io/swcode/urbo/web/security/SecurityConfiguration.kt`

**Changes**:
- Added explicit `authenticationEntryPoint` for OAuth2 resource server
- Added global exception handling for authentication failures
- Ensures HTTP 401 responses instead of connection closure

### 4. Added Jackson Annotations to Prevent Serialization Issues
**File Modified**: `urbo-user-management/src/main/kotlin/io/swcode/urbo/user/management/domain/user/User.kt`

**Changes**:
- Added `@JsonIgnore` to `roles` field
- Added `@JsonIgnore` to `getPermissions()` method
- Prevents accidental serialization of entity relationships

## How to Reproduce the Original Crash

1. Remove `@Transactional` annotations from `UserService` and `DefaultUserContextService`
2. Start backend on `localhost:8080`
3. Start frontend with Keycloak authentication
4. Call `/v1/me` endpoint with valid JWT token
5. Observe `ERR_EMPTY_RESPONSE` or `LazyInitializationException` in logs

## Testing the Fix

1. **Verify Transaction Management**:
   ```bash
   # Check logs for transaction boundaries
   # Should see transaction start/commit for each service method
   ```

2. **Test /v1/me Endpoint**:
   ```bash
   curl -H "Authorization: Bearer <token>" http://localhost:8080/v1/me
   # Should return 200 OK with user data
   ```

3. **Test Error Handling**:
   ```bash
   # Invalid token
   curl -H "Authorization: Bearer invalid" http://localhost:8080/v1/me
   # Should return 401 Unauthorized (not ERR_EMPTY_RESPONSE)
   ```

4. **Test All Endpoints**:
   - `/v1/me` ✓
   - `/v1/news` ✓
   - `/v1/parkingAreas` ✓
   - `/v1/pois` ✓
   - `/v1/citizenServices` ✓

## Configuration Properties

Add to `application.yml` or `application.properties`:

```yaml
app:
  keycloak:
    issuer-uri: http://localhost:8090/realms/swcode
    jwks-uri: http://keycloak:8080/realms/swcode/.well-known/jwks.json
    # For local development, use:
    # jwks-uri: http://localhost:8090/realms/swcode/.well-known/jwks.json
```

## Temporary Security Disable (For Testing)

If you need to temporarily disable security to isolate the issue:

```kotlin
@Bean
open fun securityFilterChain(httpSecurity: HttpSecurity): SecurityFilterChain {
    return httpSecurity
        .cors { it.disable() }
        .csrf { it.disable() }
        .authorizeHttpRequests { it.anyRequest().permitAll() }
        .build()
}
```

**Note**: Only use this for debugging. Re-enable security before deploying.

## Summary

The root cause was **missing transaction management** in `UserService`, causing `LazyInitializationException` when accessing entity relationships after the Hibernate session closed. This exception occurred in the security filter chain, causing the connection to close without sending an HTTP response.

**All fixes are now applied and the issue should be resolved.**

