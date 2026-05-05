package com.attijari.tijapi.security;

import com.attijari.tijapi.config.JwtProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

/**
 * هذا الملف هو "خبير البطاقات" أو "المترجم".
 * وظيفته فهم البطاقات السحرية (Tokens) وفك شفرتها ليعرف ما المكتوب بداخلها.
 */
@Component
public class JwtUtil {

    private final JwtProperties properties;
    private final SecretKey key;

    // هنا نقوم بصنع "الختم السري" للبنك الذي نستخدمه للتأكد من صحة البطاقات
    public JwtUtil(JwtProperties properties) {
        this.properties = properties;
        this.key = Keys.hmacShaKeyFor(properties.getSecret().getBytes(StandardCharsets.UTF_8));
    }

    /**
     * هذه الدالة تأخذ البطاقة وتقوم بفك شفرتها لتعطينا المعلومات الموجودة بداخلها (مثل اسم المستخدم).
     */
    public Claims parseToken(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /**
     * هذه الدالة تتأكد هل البطاقة صالحة أم منتهية/مزورة.
     * ترجع True إذا كانت جيدة، و False إذا كان بها مشكلة.
     */
    public boolean validateToken(String token) {
        try {
            parseToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
