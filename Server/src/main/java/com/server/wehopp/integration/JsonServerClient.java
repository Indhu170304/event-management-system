package com.server.wehopp.integration;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Component
public class JsonServerClient {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${external.json.base-url:http://localhost:3001}")
    private String baseUrl;

    public List<String> getUserIdsByEventId(Long eventId) {
        try {
            String url = baseUrl + "/tickets?eventId=" + eventId;
            @SuppressWarnings("unchecked")
            ResponseEntity<List> res = restTemplate.getForEntity(url, List.class);
            List<?> body = res.getBody();
            if (body == null) return List.of();
            Set<String> userIds = new HashSet<>();
            for (Object o : body) {
                if (o instanceof Map<?,?> m) {
                    Object uid = m.get("userId");
                    if (uid != null) userIds.add(String.valueOf(uid));
                }
            }
            return new ArrayList<>(userIds);
        } catch (RestClientException e) {
            return List.of();
        }
    }

    public boolean hasFeedback(String userId, Long eventId) {
        try {
            String url = baseUrl + "/feedback?userId=" + userId + "&eventId=" + eventId;
            @SuppressWarnings("unchecked")
            ResponseEntity<List> res = restTemplate.getForEntity(url, List.class);
            List<?> body = res.getBody();
            return body != null && !body.isEmpty();
        } catch (RestClientException e) {
            return false;
        }
    }

    public boolean hasAnyFeedback(Long eventId) {
        try {
            String url = baseUrl + "/feedback?eventId=" + eventId;
            @SuppressWarnings("unchecked")
            ResponseEntity<List> res = restTemplate.getForEntity(url, List.class);
            List<?> body = res.getBody();
            return body != null && !body.isEmpty();
        } catch (RestClientException e) {
            return false;
        }
    }
}
