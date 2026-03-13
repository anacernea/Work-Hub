package gba.leave.config;


import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Configuration
public class ExecutorServiceConfig {
	@Value("${acrmThreadPoolTaskExecutor.corePoolSize}")
	private int changeCore;
	@Value("${acrmThreadPoolTaskExecutor.maxPoolSize}")
	private int changeMaxPool;
	@Value("${acrmThreadPoolTaskExecutor.queueCapacity}")
	private int changeQueue;
	@Value("${acrmThreadPoolTaskExecutor.awaitTerminationSeconds}")
	private int changeWaitSeconds;

	@Bean(name = "cgbaleaveThreadPoolTaskExecutor")
	public ThreadPoolTaskExecutor appThreadPoolTaskExecutor() {
		ThreadPoolTaskExecutor t = new ThreadPoolTaskExecutor();
		t.setCorePoolSize(changeCore);
		t.setMaxPoolSize(changeMaxPool);
		t.setQueueCapacity(changeQueue);
		t.setAwaitTerminationSeconds(changeWaitSeconds);
		t.setAllowCoreThreadTimeOut(true);
		t.afterPropertiesSet();

		return t;
	}


}