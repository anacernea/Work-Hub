package gba.leave.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.http.client.ClientHttpRequestFactory;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

@Configuration
public class GBALeaveServiceConfiguration {

    public static final String GBA_LEAVE_GENERIC_REST_TEMPLATE = "GBA_LEAVE_GENERIC_REST_TEMPLATE";

    @Value("${rest.gbaleave.timeout.read-seconds:20}")
    private int restConnTimeoutRead;
    @Value("${rest.gbaleave.timeout.connect-seconds:3}")
    private int restConnTimeoutConnect;

    @Primary
    @Bean(name = GBA_LEAVE_GENERIC_REST_TEMPLATE)
    public RestTemplate gbaleaveRestTemplate() {
        RestTemplate restTemplate = new RestTemplate();
        restTemplate.setRequestFactory(clientHttpRequestFactory());
        return restTemplate;
    }
    private ClientHttpRequestFactory clientHttpRequestFactory() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setReadTimeout(this.restConnTimeoutRead * 1000);
        factory.setConnectTimeout(this.restConnTimeoutConnect * 1000);
        return factory;
    }
}
