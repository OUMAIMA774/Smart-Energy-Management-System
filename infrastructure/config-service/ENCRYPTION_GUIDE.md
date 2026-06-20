# Encryption Guide for Config Service

This guide explains how to encrypt sensitive configuration values in the Config Service.

## Symmetric Encryption (Development)

### Setup

Set the encryption key as an environment variable:

```bash
# Windows PowerShell
$env:ENCRYPT_KEY="mysecretkey1234567890123456"

# Linux/Mac
export ENCRYPT_KEY="mysecretkey1234567890123456"
```

**Note**: Key must be at least 16 characters long.

### Encrypt a Value

```bash
curl http://localhost:8888/encrypt `
  -u configuser:configpass `
  -d "mySecretPassword"
```

Response:
```
682bc583f4b4c5836a4d3c1e7f8b9d2a1c3e5f7g9i1k3m5o7q9s1u3w5y7a9c1e3
```

### Use in Configuration File

In your configuration YAML file (e.g., `auth-service.yml`):

```yaml
spring:
  datasource:
    username: admin
    password: '{cipher}682bc583f4b4c5836a4d3c1e7f8b9d2a1c3e5f7g9i1k3m5o7q9s1u3w5y7a9c1e3'
```

**Important**: The `{cipher}` prefix tells Config Service to decrypt the value.

### Decrypt a Value

```bash
curl http://localhost:8888/decrypt `
  -u configuser:configpass `
  -d "682bc583f4b4c5836a4d3c1e7f8b9d2a1c3e5f7g9i1k3m5o7q9s1u3w5y7a9c1e3"
```

## Asymmetric Encryption (Production)

### Generate RSA Key Pair

```bash
# Create keystore directory
mkdir -p src/main/resources/keystore

# Generate key pair
keytool -genkeypair -alias config-server-key `
  -keyalg RSA `
  -keysize 4096 `
  -dname "CN=Config Server,OU=SEMS,O=Example,L=City,ST=State,C=US" `
  -keypass myKeyPassword `
  -keystore src/main/resources/keystore/config-server.jks `
  -storepass myStorePassword
```

### Configure Config Service

Update `application-prod.yml`:

```yaml
encrypt:
  key-store:
    location: classpath:keystore/config-server.jks
    password: myStorePassword
    alias: config-server-key
    secret: myKeyPassword
```

### Extract Public Key (for clients)

```bash
keytool -list -rfc --keystore config-server.jks | openssl x509 -inform pem -pubkey -noout
```

Save the public key to a file (e.g., `config-server-public.pem`).

### Encrypt with Public Key

```bash
# Using OpenSSL
echo -n "mySecretPassword" | openssl rsautl -encrypt -pubin -inkey config-server-public.pem | base64

# Or via Config Service
curl http://localhost:8888/encrypt `
  -u configuser:configpass `
  -d "mySecretPassword"
```

## Example: Encrypting Database Passwords

### 1. Encrypt Password

```bash
curl http://localhost:8888/encrypt `
  -u configuser:configpass `
  -d "MyDatabaseP@ssw0rd"
```

### 2. Update Configuration

In `infrastructure/config-repo/auth-service.yml`:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/auth_db
    username: postgres
    password: '{cipher}AQA1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6'
```

### 3. Client Decrypts Automatically

When the Auth Service fetches its configuration, Config Service automatically decrypts the password.

## Bulk Encryption Script

Create a script to encrypt multiple values:

```bash
# encrypt-secrets.sh
#!/bin/bash

CONFIG_SERVER="http://localhost:8888"
USERNAME="configuser"
PASSWORD="configpass"

encrypt_value() {
  local value=$1
  curl -s "$CONFIG_SERVER/encrypt" \
    -u "$USERNAME:$PASSWORD" \
    -d "$value"
}

echo "Database Password: {cipher}$(encrypt_value 'MyDatabaseP@ssw0rd')"
echo "JWT Secret: {cipher}$(encrypt_value 'MyJwtSecretKey123456789')"
echo "Redis Password: {cipher}$(encrypt_value 'MyRedisP@ssw0rd')"
```

Run the script:

```bash
chmod +x encrypt-secrets.sh
./encrypt-secrets.sh
```

## Security Best Practices

### 1. Never Commit Plain Secrets

❌ **Bad**:
```yaml
spring:
  datasource:
    password: MyPlainTextPassword
```

✅ **Good**:
```yaml
spring:
  datasource:
    password: '{cipher}AQA1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6'
```

### 2. Protect Encryption Keys

- Store encryption keys in environment variables
- Use secrets management tools (HashiCorp Vault, AWS Secrets Manager)
- Never commit keystore files to Git
- Rotate keys regularly

### 3. Use Asymmetric Encryption in Production

- Symmetric: Development only
- Asymmetric: Production and staging

### 4. Secure the Keystore

```bash
# Set restrictive permissions
chmod 600 config-server.jks

# Add to .gitignore
echo "*.jks" >> .gitignore
```

### 5. Use HTTPS in Production

```yaml
server:
  port: 8443
  ssl:
    enabled: true
    key-store: classpath:keystore/config-server.jks
    key-store-password: ${KEYSTORE_PASSWORD}
    key-alias: config-server-key
```

## Common Values to Encrypt

1. **Database Credentials**
   ```yaml
   spring.datasource.password
   ```

2. **JWT Secrets**
   ```yaml
   jwt.secret
   ```

3. **API Keys**
   ```yaml
   external.api.key
   ```

4. **Redis Password**
   ```yaml
   spring.redis.password
   ```

5. **Kafka Credentials**
   ```yaml
   spring.kafka.properties.sasl.jaas.config
   ```

6. **Email Credentials**
   ```yaml
   spring.mail.password
   ```

## Troubleshooting

### "Cannot decrypt: key missing"

**Solution**: Set the `ENCRYPT_KEY` environment variable or configure keystore.

### "Decryption failed"

**Causes**:
- Wrong encryption key
- Corrupted encrypted value
- Missing `{cipher}` prefix

**Solution**:
```bash
# Verify encryption key
echo $ENCRYPT_KEY

# Re-encrypt the value
curl http://localhost:8888/encrypt -u configuser:configpass -d "value"
```

### "Illegal key size"

**Solution**: Ensure you have Java Cryptography Extension (JCE) Unlimited Strength installed (included by default in Java 8u161+).

## Verification

### Test Encryption/Decryption

```bash
# Encrypt
ENCRYPTED=$(curl -s http://localhost:8888/encrypt \
  -u configuser:configpass \
  -d "TestPassword123")

echo "Encrypted: $ENCRYPTED"

# Decrypt
DECRYPTED=$(curl -s http://localhost:8888/decrypt \
  -u configuser:configpass \
  -d "$ENCRYPTED")

echo "Decrypted: $DECRYPTED"
```

### Verify in Client

```bash
# Fetch service configuration
curl http://localhost:8888/auth-service/dev \
  -u configuser:configpass | jq '.propertySources[].source'
```

The decrypted values should appear in plain text in the response.

## References

- [Spring Cloud Config Encryption](https://cloud.spring.io/spring-cloud-config/reference/html/#_encryption_and_decryption)
- [Java Keytool Documentation](https://docs.oracle.com/en/java/javase/11/tools/keytool.html)
- [OpenSSL RSA Encryption](https://www.openssl.org/docs/man1.1.1/man1/rsautl.html)
